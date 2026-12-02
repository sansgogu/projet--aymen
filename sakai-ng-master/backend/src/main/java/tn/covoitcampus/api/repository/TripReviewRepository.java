package tn.covoitcampus.api.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.covoitcampus.api.model.TripReview;

public interface TripReviewRepository extends JpaRepository<TripReview, Long> {
    boolean existsByBookingIdAndReviewerId(Long bookingId, Long reviewerId);
    List<TripReview> findByRevieweeIdOrderByCreatedAtDesc(Long revieweeId);
    long countByRevieweeId(Long revieweeId);
    @Query("select avg(r.score) from TripReview r where r.reviewee.id=:userId")
    Double averageScoreForUser(@Param("userId") Long userId);
}
