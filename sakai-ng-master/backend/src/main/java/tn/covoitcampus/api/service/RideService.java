package tn.covoitcampus.api.service;
import tn.covoitcampus.api.dto.*;
import tn.covoitcampus.api.model.*;
import tn.covoitcampus.api.repository.RideRepository;
import tn.covoitcampus.api.repository.BookingRepository;
import java.time.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
@Service
public class RideService {
 private final RideRepository rides; private final BookingRepository bookings; private final UserService users; private final VehicleService vehicles; private final FavoriteRouteService favoriteRoutes; private final NotificationService notifications;
 public RideService(RideRepository rides,BookingRepository bookings,UserService users,VehicleService vehicles,FavoriteRouteService favoriteRoutes,NotificationService notifications){this.rides=rides;this.bookings=bookings;this.users=users;this.vehicles=vehicles;this.favoriteRoutes=favoriteRoutes;this.notifications=notifications;}
 @Transactional public RideResponse create(CreateRideRequest req,Long driverId){
  AppUser driver=users.requireUser(driverId);
  if(driver.getRole()!=UserRole.CONDUCTEUR)throw new ResponseStatusException(HttpStatus.CONFLICT,"Le profil doit avoir le rôle CONDUCTEUR");
  if(req.departure().trim().equalsIgnoreCase(req.destination().trim()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Le départ et la destination doivent être différents");
  Vehicle vehicle=req.vehicleId()==null?null:vehicles.requireOwned(req.vehicleId(),driverId);
  if(vehicle!=null&&req.totalSeats()>vehicle.getPassengerSeats())throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Le nombre de places du trajet dépasse la capacité du véhicule");
  Ride ride=rides.save(new Ride(driver,vehicle,req.departure().trim(),req.destination().trim(),req.departureAt(),req.totalSeats(),req.pricePerSeat(),req.notes(),req.recurring()));
  favoriteRoutes.notifyMatchingPassengers(ride);
  return RideResponse.from(ride);
 }
 @Transactional public RideResponse update(Long id,CreateRideRequest req,Long driverId){
  Ride ride=requireRideForUpdate(id);
  if(!ride.getDriver().getId().equals(driverId))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Seul le conducteur peut modifier ce trajet");
  if(ride.getStatus()==RideStatus.CANCELLED||ride.getStatus()==RideStatus.COMPLETED)throw new ResponseStatusException(HttpStatus.CONFLICT,"Ce trajet ne peut plus être modifié");
  if(req.departure().trim().equalsIgnoreCase(req.destination().trim()))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Le départ et la destination doivent être différents");
  Vehicle vehicle=req.vehicleId()==null?null:vehicles.requireOwned(req.vehicleId(),driverId);
  long occupiedSeats=bookings.sumSeatsByRideAndStatus(id,BookingStatus.ACCEPTED);
  if(req.totalSeats()<occupiedSeats)throw new ResponseStatusException(HttpStatus.CONFLICT,"Le nombre de places ne peut pas être inférieur aux places déjà réservées");
  if(vehicle!=null&&req.totalSeats()>vehicle.getPassengerSeats())throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Le nombre de places du trajet dépasse la capacité du véhicule");
  ride.updateDetails(req.departure().trim(),req.destination().trim(),req.departureAt(),req.totalSeats(),(int)occupiedSeats,req.pricePerSeat(),req.notes(),vehicle,req.recurring());
  return RideResponse.from(ride);
 }
 @Transactional(readOnly=true) public List<RideResponse> search(String departure,String destination,LocalDate date){
  String from=clean(departure),to=clean(destination); List<Ride> found;
  if(date==null)found=rides.findByStatusAndDepartureAtAfterOrderByDepartureAtAsc(RideStatus.PUBLISHED,LocalDateTime.now()).stream().filter(r->r.getDeparture().toLowerCase().contains(from.toLowerCase())&&r.getDestination().toLowerCase().contains(to.toLowerCase())).toList();
  else found=rides.findByStatusAndDepartureContainingIgnoreCaseAndDestinationContainingIgnoreCaseAndDepartureAtBetweenOrderByDepartureAtAsc(RideStatus.PUBLISHED,from,to,date.atStartOfDay(),date.atTime(LocalTime.MAX));
  return found.stream().map(RideResponse::from).toList();
 }
 @Transactional(readOnly=true) public List<RideResponse> mine(Long driverId){AppUser driver=users.requireUser(driverId);if(driver.getRole()!=UserRole.CONDUCTEUR)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Cette liste est réservée aux conducteurs");return rides.findByDriverIdOrderByDepartureAtDesc(driverId).stream().map(RideResponse::from).toList();}
 @Transactional(readOnly=true) public RideResponse findById(Long id){return RideResponse.from(requireRide(id));}
 @Transactional public void cancel(Long id,Long actorId,UserRole actorRole){Ride ride=requireRideForUpdate(id);if(actorRole!=UserRole.ADMINISTRATEUR&&!ride.getDriver().getId().equals(actorId))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Seul le conducteur de ce trajet peut l’annuler");if(ride.getStatus()==RideStatus.CANCELLED||ride.getStatus()==RideStatus.COMPLETED)throw new ResponseStatusException(HttpStatus.CONFLICT,"Ce trajet ne peut plus être annulé");ride.cancel();notifyPassengers(ride,"Trajet annulé","Le trajet "+ride.getDeparture()+" → "+ride.getDestination()+" a été annulé par le conducteur.");}
 @Transactional public RideResponse reportDelay(Long id,DelayRideRequest request,Long driverId){Ride ride=requireRideForUpdate(id);if(!ride.getDriver().getId().equals(driverId))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Seul le conducteur peut signaler un retard");if(ride.getStatus()!=RideStatus.PUBLISHED&&ride.getStatus()!=RideStatus.FULL)throw new ResponseStatusException(HttpStatus.CONFLICT,"Ce trajet ne peut plus être modifié");if(!ride.getDepartureAt().isAfter(LocalDateTime.now()))throw new ResponseStatusException(HttpStatus.CONFLICT,"Le retard ne peut être signalé qu’avant le départ");ride.delayBy(request.delayMinutes());String message="Le trajet "+ride.getDeparture()+" → "+ride.getDestination()+" aura "+request.delayMinutes()+" minutes de retard. Nouveau départ : "+ride.getDepartureAt().toString().replace('T',' ')+".";if(request.message()!=null&&!request.message().isBlank())message+=" Information du conducteur : "+request.message().trim();notifyPassengers(ride,"Retard signalé",message);return RideResponse.from(ride);}
 private void notifyPassengers(Ride ride,String title,String message){bookings.findByRideIdAndStatusIn(ride.getId(),List.of(BookingStatus.PENDING,BookingStatus.ACCEPTED)).forEach(booking->notifications.create(booking.getPassenger().getId(),title,message,booking.getId()));}
 @Transactional public RideResponse complete(Long id,Long actorId){Ride ride=requireRideForUpdate(id);if(!ride.getDriver().getId().equals(actorId))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Seul le conducteur peut terminer ce trajet");if(ride.getStatus()==RideStatus.CANCELLED||ride.getStatus()==RideStatus.COMPLETED)throw new ResponseStatusException(HttpStatus.CONFLICT,"Ce trajet ne peut pas être terminé");if(ride.getDepartureAt().isAfter(LocalDateTime.now()))throw new ResponseStatusException(HttpStatus.CONFLICT,"Le trajet ne peut être terminé qu’après son départ");ride.complete();return RideResponse.from(ride);}
 @Transactional(readOnly=true) public Ride requireRide(Long id){return rides.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trajet introuvable"));}
 @Transactional public Ride requireRideForUpdate(Long id){return rides.findByIdForUpdate(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Trajet introuvable"));}
 private String clean(String value){return value==null?"":value.trim();}
}
