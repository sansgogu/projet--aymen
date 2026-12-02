package tn.covoitcampus.api.service;

import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.covoitcampus.api.dto.CreateReviewRequest;
import tn.covoitcampus.api.dto.ReviewOpportunityResponse;
import tn.covoitcampus.api.dto.TripReviewResponse;
import tn.covoitcampus.api.model.AppUser;
import tn.covoitcampus.api.model.Booking;
import tn.covoitcampus.api.model.BookingStatus;
import tn.covoitcampus.api.model.RideStatus;
import tn.covoitcampus.api.model.TripReview;
import tn.covoitcampus.api.model.UserRole;
import tn.covoitcampus.api.repository.BookingRepository;
import tn.covoitcampus.api.repository.TripReviewRepository;

@Service
public class TripReviewService {
    private final BookingRepository bookings;
    private final TripReviewRepository reviews;
    private final UserService users;

    public TripReviewService(BookingRepository bookings, TripReviewRepository reviews, UserService users) {
        this.bookings = bookings;
        this.reviews = reviews;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<ReviewOpportunityResponse> opportunities(Long userId, UserRole role) {
        users.requireUser(userId);
        List<Booking> completed = new ArrayList<>();
        if (role == UserRole.PASSAGER) completed.addAll(bookings.findCompletedForPassenger(userId, BookingStatus.ACCEPTED));
        if (role == UserRole.CONDUCTEUR) completed.addAll(bookings.findCompletedForDriver(userId, BookingStatus.ACCEPTED));
        return completed.stream().filter(b -> !reviews.existsByBookingIdAndReviewerId(b.getId(), userId)).map(b -> {
            AppUser other = b.getPassenger().getId().equals(userId) ? b.getRide().getDriver() : b.getPassenger();
            return new ReviewOpportunityResponse(b.getId(), b.getRide().getId(), b.getRide().getDeparture(), b.getRide().getDestination(), b.getRide().getDepartureAt(), other.getFullName());
        }).toList();
    }

    @Transactional(readOnly = true)
    public List<TripReviewResponse> received(Long userId) {
        users.requireUser(userId);
        return reviews.findByRevieweeIdOrderByCreatedAtDesc(userId).stream().map(TripReviewResponse::from).toList();
    }

    @Transactional
    public TripReviewResponse create(Long userId, CreateReviewRequest request) {
        Booking booking = bookings.findById(request.bookingId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Réservation introuvable"));
        if (booking.getStatus() != BookingStatus.ACCEPTED || booking.getRide().getStatus() != RideStatus.COMPLETED)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tu peux évaluer uniquement un trajet terminé et confirmé");
        AppUser reviewee;
        if (booking.getPassenger().getId().equals(userId)) reviewee = booking.getRide().getDriver();
        else if (booking.getRide().getDriver().getId().equals(userId)) reviewee = booking.getPassenger();
        else throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette réservation ne vous appartient pas");
        if (reviews.existsByBookingIdAndReviewerId(booking.getId(), userId)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Tu as déjà évalué cette personne pour ce trajet");
        AppUser reviewer = users.requireUser(userId);
        String comment = request.comment() == null || request.comment().isBlank() ? null : request.comment().trim();
        return TripReviewResponse.from(reviews.save(new TripReview(booking, reviewer, reviewee, request.score(), comment)));
    }
}
