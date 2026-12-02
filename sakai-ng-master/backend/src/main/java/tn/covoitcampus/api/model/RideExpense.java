package tn.covoitcampus.api.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "ride_expenses", indexes = @Index(name = "idx_ride_expenses_ride", columnList = "ride_id, created_at"))
public class RideExpense {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "ride_id", nullable = false) private Ride ride;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "created_by", nullable = false) private AppUser createdBy;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private ExpenseCategory category;
    @Column(nullable = false, length = 120) private String description;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal amount;
    @Column(nullable = false, updatable = false) private Instant createdAt = Instant.now();

    protected RideExpense() {}
    public RideExpense(Ride ride, AppUser createdBy, ExpenseCategory category, String description, BigDecimal amount) {
        this.ride = ride; this.createdBy = createdBy; this.category = category; this.description = description; this.amount = amount;
    }
    public Long getId() { return id; } public ExpenseCategory getCategory() { return category; }
    public String getDescription() { return description; } public BigDecimal getAmount() { return amount; }
    public Instant getCreatedAt() { return createdAt; }
}
