package tn.covoitcampus.api.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "recurring_ride_plans")
public class RecurringRidePlan {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "driver_id", nullable = false) private AppUser driver;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "vehicle_id") private Vehicle vehicle;
    @Column(nullable = false, length = 120) private String departure;
    @Column(nullable = false, length = 120) private String destination;
    @Column(nullable = false, length = 80) private String daysOfWeek;
    @Column(nullable = false) private LocalDate startDate;
    @Column(nullable = false) private LocalDate endDate;
    @Column(nullable = false) private LocalTime departureTime;
    @Column(nullable = false) private int totalSeats;
    @Column(precision = 8, scale = 2) private BigDecimal pricePerSeat;
    @Column(length = 500) private String notes;
    @Column(nullable = false) private boolean active = true;

    protected RecurringRidePlan() {}
    public RecurringRidePlan(AppUser driver, Vehicle vehicle, String departure, String destination, String daysOfWeek,
            LocalDate startDate, LocalDate endDate, LocalTime departureTime, int totalSeats, BigDecimal pricePerSeat, String notes) {
        this.driver = driver; this.vehicle = vehicle; this.departure = departure; this.destination = destination;
        this.daysOfWeek = daysOfWeek; this.startDate = startDate; this.endDate = endDate;
        this.departureTime = departureTime; this.totalSeats = totalSeats; this.pricePerSeat = pricePerSeat; this.notes = notes;
    }
    public void deactivate() { this.active = false; }
    public void setActive(boolean active) { this.active = active; }
    public Long getId() { return id; } public AppUser getDriver() { return driver; } public Vehicle getVehicle() { return vehicle; }
    public String getDeparture() { return departure; } public String getDestination() { return destination; }
    public String getDaysOfWeek() { return daysOfWeek; } public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; } public LocalTime getDepartureTime() { return departureTime; }
    public int getTotalSeats() { return totalSeats; } public BigDecimal getPricePerSeat() { return pricePerSeat; }
    public String getNotes() { return notes; } public boolean isActive() { return active; }
}
