package tn.covoitcampus.api.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.covoitcampus.api.dto.AdminStatisticsResponse;
import tn.covoitcampus.api.dto.DriverStatisticsResponse;
import tn.covoitcampus.api.model.BookingStatus;
import tn.covoitcampus.api.model.RideStatus;
import tn.covoitcampus.api.model.UserRole;
import tn.covoitcampus.api.repository.BookingRepository;
import tn.covoitcampus.api.repository.RideRepository;
import tn.covoitcampus.api.repository.TripReviewRepository;
import tn.covoitcampus.api.repository.UserRepository;

@Service
public class StatisticsService {
    private final RideRepository rides;
    private final BookingRepository bookings;
    private final TripReviewRepository reviews;
    private final UserRepository users;

    public StatisticsService(RideRepository rides, BookingRepository bookings, TripReviewRepository reviews, UserRepository users) {
        this.rides = rides;
        this.bookings = bookings;
        this.reviews = reviews;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public DriverStatisticsResponse forDriver(Long driverId, UserRole role) {
        if (role != UserRole.CONDUCTEUR) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ces statistiques sont réservées aux conducteurs");
        long active = rides.countByDriverIdAndStatus(driverId, RideStatus.PUBLISHED) + rides.countByDriverIdAndStatus(driverId, RideStatus.FULL);
        long completed = rides.countByDriverIdAndStatus(driverId, RideStatus.COMPLETED);
        return new DriverStatisticsResponse(rides.countByDriverId(driverId), active, completed,
            bookings.countByRideDriverIdAndStatus(driverId, BookingStatus.ACCEPTED),
            bookings.sumSeatsByDriverAndStatus(driverId, BookingStatus.ACCEPTED), reviews.countByRevieweeId(driverId),
            reviews.averageScoreForUser(driverId));
    }

    @Transactional(readOnly = true)
    public AdminStatisticsResponse global(UserRole role) {
        if (role != UserRole.ADMINISTRATEUR) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ces statistiques sont réservées à l’administration");
        long active = rides.countByStatus(RideStatus.PUBLISHED) + rides.countByStatus(RideStatus.FULL);
        return new AdminStatisticsResponse(users.count(), users.countByRole(UserRole.PASSAGER), users.countByRole(UserRole.CONDUCTEUR),
            rides.count(), active, rides.countByStatus(RideStatus.COMPLETED), bookings.count(),
            bookings.countByStatus(BookingStatus.ACCEPTED), reviews.count());
    }
}
