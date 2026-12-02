package tn.covoitcampus.api.model;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="bookings")
public class Booking {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="ride_id",nullable=false) private Ride ride;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="passenger_id",nullable=false) private AppUser passenger;
 @Column(nullable=false) private int seats;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private BookingStatus status=BookingStatus.PENDING;
 @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now();
 protected Booking() {}
 public Booking(Ride ride,AppUser passenger,int seats){this.ride=ride;this.passenger=passenger;this.seats=seats;}
 public void setStatus(BookingStatus status){this.status=status;}
 public Long getId(){return id;} public Ride getRide(){return ride;} public AppUser getPassenger(){return passenger;} public int getSeats(){return seats;} public BookingStatus getStatus(){return status;} public Instant getCreatedAt(){return createdAt;}
}