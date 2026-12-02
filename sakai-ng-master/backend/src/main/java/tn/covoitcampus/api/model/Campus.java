package tn.covoitcampus.api.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "campuses", uniqueConstraints = @UniqueConstraint(name = "uk_campuses_name_city", columnNames = { "name", "city" }))
public class Campus {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 120) private String name;
    @Column(nullable = false, length = 120) private String city;
    @Column(nullable = false, length = 240) private String address;
    @Column(nullable = false) private boolean active = true;
    @Column(nullable = false, updatable = false, name = "created_at") private Instant createdAt = Instant.now();
    protected Campus() {}
    public Campus(String name, String city, String address) { this.name = name; this.city = city; this.address = address; }
    public void update(String name, String city, String address) { this.name = name; this.city = city; this.address = address; }
    public void setActive(boolean active) { this.active = active; }
    public Long getId() { return id; } public String getName() { return name; } public String getCity() { return city; }
    public String getAddress() { return address; } public boolean isActive() { return active; } public Instant getCreatedAt() { return createdAt; }
}
