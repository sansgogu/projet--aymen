package tn.covoitcampus.api.service;
import tn.covoitcampus.api.dto.*;
import tn.covoitcampus.api.model.*;
import tn.covoitcampus.api.repository.BookingRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
@Service
public class BookingService {
 private static final List<BookingStatus> ACTIVE=List.of(BookingStatus.PENDING,BookingStatus.ACCEPTED);
 private final BookingRepository bookings; private final RideService rides; private final UserService users; private final NotificationService notifications;
 public BookingService(BookingRepository bookings,RideService rides,UserService users,NotificationService notifications){this.bookings=bookings;this.rides=rides;this.users=users;this.notifications=notifications;}
 @Transactional public BookingResponse request(Long rideId,Long passengerId,CreateBookingRequest req){
  Ride ride=rides.requireRideForUpdate(rideId); AppUser passenger=users.requireUser(passengerId);
  if(ride.getDriver().getId().equals(passenger.getId()))conflict("Un conducteur ne peut pas réserver son propre trajet");
  if(ride.getStatus()!=RideStatus.PUBLISHED||!ride.getDepartureAt().isAfter(LocalDateTime.now()))conflict("Ce trajet n’accepte plus de réservations");
  if(bookings.existsByRideIdAndPassengerIdAndStatusIn(rideId,passenger.getId(),ACTIVE))conflict("Une demande active existe déjà pour ce trajet");
  Booking booking=bookings.save(new Booking(ride,passenger,req.seats()));
  notifications.create(ride.getDriver().getId(),"Nouvelle demande de réservation",passenger.getFullName()+" demande "+req.seats()+" place(s) pour "+ride.getDeparture()+" → "+ride.getDestination()+".",booking.getId());
  return BookingResponse.from(booking);
 }
 @Transactional(readOnly=true) public List<BookingResponse> forPassenger(Long userId){users.requireUser(userId);return bookings.findByPassengerIdOrderByCreatedAtDesc(userId).stream().map(BookingResponse::from).toList();}
 @Transactional(readOnly=true) public List<BookingResponse> forDriver(Long driverId){users.requireUser(driverId);return bookings.findByRideDriverIdOrderByCreatedAtDesc(driverId).stream().map(BookingResponse::from).toList();}
 @Transactional public BookingResponse updateStatus(Long bookingId,BookingStatus target,Long actorId,UserRole actorRole){
  Booking b=bookings.findByIdForUpdate(bookingId).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Réservation introuvable"));
  Ride ride=rides.requireRideForUpdate(b.getRide().getId()); BookingStatus current=b.getStatus();
  boolean admin=actorRole==UserRole.ADMINISTRATEUR;
  boolean driver=ride.getDriver().getId().equals(actorId);
  boolean passenger=b.getPassenger().getId().equals(actorId);
  if(target==BookingStatus.ACCEPTED){
   if(!admin&&!driver)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Seul le conducteur peut accepter une demande");
   if(current!=BookingStatus.PENDING)conflict("Seule une demande en attente peut être acceptée");
   if(ride.getStatus()!=RideStatus.PUBLISHED||ride.getAvailableSeats()<b.getSeats())conflict("Le nombre de places disponibles est insuffisant");
   ride.acceptSeats(b.getSeats());
  }else if(target==BookingStatus.REJECTED){if(!admin&&!driver)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Seul le conducteur peut refuser une demande");if(current!=BookingStatus.PENDING)conflict("Seule une demande en attente peut être refusée");}
  else if(target==BookingStatus.CANCELLED){
   if(!admin&&!passenger)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Seul le passager peut annuler sa demande");
   if(current!=BookingStatus.PENDING&&current!=BookingStatus.ACCEPTED)conflict("Cette réservation ne peut plus être annulée");
   if(current==BookingStatus.ACCEPTED)ride.releaseSeats(b.getSeats());
  }else throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Statut de réservation non pris en charge");
  b.setStatus(target);
  if(target==BookingStatus.ACCEPTED)notifications.create(b.getPassenger().getId(),"Réservation acceptée","Votre demande pour "+ride.getDeparture()+" → "+ride.getDestination()+" a été acceptée.",b.getId());
  else if(target==BookingStatus.REJECTED)notifications.create(b.getPassenger().getId(),"Demande refusée","Votre demande pour "+ride.getDeparture()+" → "+ride.getDestination()+" a été refusée.",b.getId());
  else if(target==BookingStatus.CANCELLED)notifications.create(ride.getDriver().getId(),"Réservation annulée",b.getPassenger().getFullName()+" a annulé sa demande pour "+ride.getDeparture()+" → "+ride.getDestination()+".",b.getId());
  return BookingResponse.from(b);
 }
 private void conflict(String message){throw new ResponseStatusException(HttpStatus.CONFLICT,message);}
}
