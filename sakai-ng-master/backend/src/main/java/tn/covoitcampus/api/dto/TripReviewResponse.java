package tn.covoitcampus.api.dto;

import java.time.Instant;
import tn.covoitcampus.api.model.TripReview;

public record TripReviewResponse(Long id, Long bookingId, Long rideId, String reviewerName, String revieweeName,
                                int score, String comment, Instant createdAt) {
    public static TripReviewResponse from(TripReview review) {
        return new TripReviewResponse(review.getId(), review.getBooking().getId(), review.getBooking().getRide().getId(),
            review.getReviewer().getFullName(), review.getReviewee().getFullName(), review.getScore(), review.getComment(), review.getCreatedAt());
    }
}
