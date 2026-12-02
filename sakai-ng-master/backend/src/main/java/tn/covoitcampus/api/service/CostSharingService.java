package tn.covoitcampus.api.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.covoitcampus.api.dto.CostSharingResponse;
import tn.covoitcampus.api.dto.CreateRideExpenseRequest;
import tn.covoitcampus.api.dto.RideExpenseResponse;
import tn.covoitcampus.api.model.AppUser;
import tn.covoitcampus.api.model.Booking;
import tn.covoitcampus.api.model.BookingStatus;
import tn.covoitcampus.api.model.Ride;
import tn.covoitcampus.api.model.RideExpense;
import tn.covoitcampus.api.model.RideStatus;
import tn.covoitcampus.api.model.UserRole;
import tn.covoitcampus.api.repository.BookingRepository;
import tn.covoitcampus.api.repository.RideExpenseRepository;

@Service
public class CostSharingService {
    private final RideExpenseRepository expenses;
    private final BookingRepository bookings;
    private final RideService rides;
    private final UserService users;

    public CostSharingService(RideExpenseRepository expenses, BookingRepository bookings, RideService rides, UserService users) {
        this.expenses = expenses; this.bookings = bookings; this.rides = rides; this.users = users;
    }

    @Transactional(readOnly = true)
    public CostSharingResponse summary(Long rideId, Long actorId, UserRole role) {
        Ride ride = rides.requireRide(rideId);
        int seats = authorizedSeats(ride, actorId, role);
        List<RideExpense> rows = expenses.findByRideIdOrderByCreatedAtDesc(rideId);
        BigDecimal total = rows.stream().map(RideExpense::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        int participants = 1 + Math.toIntExact(bookings.sumSeatsByRideAndStatus(rideId, BookingStatus.ACCEPTED));
        BigDecimal share = participants == 0 ? BigDecimal.ZERO : total.multiply(BigDecimal.valueOf(seats)).divide(BigDecimal.valueOf(participants), 2, RoundingMode.HALF_UP);
        return new CostSharingResponse(ride.getId(), ride.getDeparture(), ride.getDestination(), ride.getDepartureAt(),
            ride.getDriver().getFullName(), total, participants, seats, share, rows.stream().map(RideExpenseResponse::from).toList());
    }

    @Transactional
    public CostSharingResponse add(Long rideId, Long actorId, UserRole role, CreateRideExpenseRequest request) {
        Ride ride = rides.requireRideForUpdate(rideId);
        if (role != UserRole.CONDUCTEUR || !ride.getDriver().getId().equals(actorId))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Seul le conducteur du trajet peut ajouter une dépense");
        if (ride.getStatus() == RideStatus.CANCELLED) throw new ResponseStatusException(HttpStatus.CONFLICT, "Impossible d’ajouter une dépense à un trajet annulé");
        AppUser driver = users.requireUser(actorId);
        expenses.save(new RideExpense(ride, driver, request.category(), request.description().trim(), request.amount()));
        return summary(rideId, actorId, role);
    }

    private int authorizedSeats(Ride ride, Long actorId, UserRole role) {
        if (role == UserRole.ADMINISTRATEUR) return 0;
        if (ride.getDriver().getId().equals(actorId)) return 1;
        Booking booking = bookings.findFirstByRideIdAndPassengerIdAndStatus(ride.getId(), actorId, BookingStatus.ACCEPTED)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Le détail des frais est réservé aux participants du trajet"));
        return booking.getSeats();
    }
}
