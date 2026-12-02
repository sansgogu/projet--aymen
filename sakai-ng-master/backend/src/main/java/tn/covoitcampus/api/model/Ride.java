package tn.covoitcampus.api.model;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Entity @Table(name="rides")
public class Ride {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="driver_id",nullable=false) private AppUser driver;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="vehicle_id") private Vehicle vehicle;
 @Column(nullable=false,length=120) private String departure;
 @Column(nullable=false,length=120) private String destination;
 @Column(nullable=false) private LocalDateTime departureAt;
 @Column(nullable=false) private int totalSeats;
 @Column(nullable=false) private int availableSeats;
 @Column(precision=8,scale=2) private BigDecimal pricePerSeat;
 @Column(length=500) private String notes;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=20) private RideStatus status=RideStatus.PUBLISHED;
 @Column(nullable=false) private boolean recurring;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="recurring_plan_id") private RecurringRidePlan recurringPlan;
 @Version private long version;
 protected Ride() {}
 public Ride(AppUser driver,Vehicle vehicle,String departure,String destination,LocalDateTime departureAt,int totalSeats,BigDecimal pricePerSeat,String notes,boolean recurring){this.driver=driver;this.vehicle=vehicle;this.departure=departure;this.destination=destination;this.departureAt=departureAt;this.totalSeats=totalSeats;this.availableSeats=totalSeats;this.pricePerSeat=pricePerSeat;this.notes=notes;this.recurring=recurring;this.status=RideStatus.PUBLISHED;}
 public Ride(AppUser driver,Vehicle vehicle,String departure,String destination,LocalDateTime departureAt,int totalSeats,BigDecimal pricePerSeat,String notes,RecurringRidePlan recurringPlan){this(driver,vehicle,departure,destination,departureAt,totalSeats,pricePerSeat,notes,true);this.recurringPlan=recurringPlan;}
 public void cancel(){status=RideStatus.CANCELLED;}
 public void delayBy(int minutes){departureAt=departureAt.plusMinutes(minutes);}
 public void complete(){status=RideStatus.COMPLETED;}
 public void updateDetails(String departure,String destination,LocalDateTime departureAt,int totalSeats,int occupiedSeats,BigDecimal pricePerSeat,String notes,Vehicle vehicle,boolean recurring){this.departure=departure;this.destination=destination;this.departureAt=departureAt;this.totalSeats=totalSeats;this.availableSeats=totalSeats-occupiedSeats;this.pricePerSeat=pricePerSeat;this.notes=notes;this.vehicle=vehicle;this.recurring=recurring;this.status=this.availableSeats==0?RideStatus.FULL:RideStatus.PUBLISHED;}
 public void acceptSeats(int seats){availableSeats-=seats;if(availableSeats==0)status=RideStatus.FULL;}
 public void releaseSeats(int seats){availableSeats=Math.min(totalSeats,availableSeats+seats);if(status==RideStatus.FULL&&availableSeats>0)status=RideStatus.PUBLISHED;}
 public Long getId(){return id;} public AppUser getDriver(){return driver;} public Vehicle getVehicle(){return vehicle;} public String getDeparture(){return departure;} public String getDestination(){return destination;} public LocalDateTime getDepartureAt(){return departureAt;} public int getTotalSeats(){return totalSeats;} public int getAvailableSeats(){return availableSeats;} public BigDecimal getPricePerSeat(){return pricePerSeat;} public String getNotes(){return notes;} public RideStatus getStatus(){return status;} public boolean isRecurring(){return recurring;}
 public RecurringRidePlan getRecurringPlan(){return recurringPlan;}
}
