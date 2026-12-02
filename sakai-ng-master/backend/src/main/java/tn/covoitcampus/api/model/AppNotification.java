package tn.covoitcampus.api.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "app_notifications", indexes = @Index(name = "idx_notifications_recipient_created", columnList = "recipient_id, created_at"))
public class AppNotification {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recipient_id", nullable = false)
    private AppUser recipient;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false, length = 500)
    private String message;

    @Column(name = "booking_id")
    private Long bookingId;

    @Column(nullable = false, updatable = false, name = "created_at")
    private Instant createdAt = Instant.now();

    @Column(name = "read_at")
    private Instant readAt;

    protected AppNotification() {}

    public AppNotification(AppUser recipient, String title, String message, Long bookingId) {
        this.recipient = recipient;
        this.title = title;
        this.message = message;
        this.bookingId = bookingId;
    }

    public Long getId() { return id; }
    public AppUser getRecipient() { return recipient; }
    public String getTitle() { return title; }
    public String getMessage() { return message; }
    public Long getBookingId() { return bookingId; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getReadAt() { return readAt; }
    public void markRead() { if (readAt == null) readAt = Instant.now(); }
}
