package tn.covoitcampus.api.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "trip_reviews", uniqueConstraints = @UniqueConstraint(name = "uk_review_booking_reviewer", columnNames = {"booking_id", "reviewer_id"}))
public class TripReview {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reviewer_id", nullable = false)
    private AppUser reviewer;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reviewee_id", nullable = false)
    private AppUser reviewee;

    @Column(nullable = false)
    private int score;

    @Column(length = 1000)
    private String comment;

    @Column(nullable = false, updatable = false, name = "created_at")
    private Instant createdAt = Instant.now();

    protected TripReview() {}

    public TripReview(Booking booking, AppUser reviewer, AppUser reviewee, int score, String comment) {
        this.booking = booking;
        this.reviewer = reviewer;
        this.reviewee = reviewee;
        this.score = score;
        this.comment = comment;
    }

    public Long getId() { return id; }
    public Booking getBooking() { return booking; }
    public AppUser getReviewer() { return reviewer; }
    public AppUser getReviewee() { return reviewee; }
    public int getScore() { return score; }
    public String getComment() { return comment; }
    public Instant getCreatedAt() { return createdAt; }
}
