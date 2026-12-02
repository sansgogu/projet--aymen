package tn.covoitcampus.api.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "favorite_routes", uniqueConstraints = @UniqueConstraint(name = "uk_favorite_owner_route", columnNames = {"owner_id", "departure", "destination"}))
public class FavoriteRoute {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private AppUser owner;

    @Column(nullable = false, length = 120)
    private String departure;

    @Column(nullable = false, length = 120)
    private String destination;

    @Column(nullable = false, updatable = false, name = "created_at")
    private Instant createdAt = Instant.now();

    protected FavoriteRoute() {}

    public FavoriteRoute(AppUser owner, String departure, String destination) {
        this.owner = owner;
        this.departure = departure;
        this.destination = destination;
    }

    public Long getId() { return id; }
    public AppUser getOwner() { return owner; }
    public String getDeparture() { return departure; }
    public String getDestination() { return destination; }
    public Instant getCreatedAt() { return createdAt; }
}
