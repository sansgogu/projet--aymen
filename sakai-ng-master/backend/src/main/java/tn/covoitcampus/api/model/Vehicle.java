package tn.covoitcampus.api.model;

import jakarta.persistence.*;

@Entity
@Table(name = "vehicles", uniqueConstraints = @UniqueConstraint(name = "uk_vehicles_registration", columnNames = "registration_number"))
public class Vehicle {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private AppUser owner;

    @Column(name = "registration_number", nullable = false, length = 20)
    private String registrationNumber;

    @Column(nullable = false, length = 50)
    private String brand;

    @Column(nullable = false, length = 60)
    private String model;

    @Column(nullable = false)
    private int passengerSeats;

    @Column(length = 30)
    private String color;

    protected Vehicle() {}

    public Vehicle(AppUser owner, String registrationNumber, String brand, String model, int passengerSeats, String color) {
        this.owner = owner;
        this.registrationNumber = registrationNumber;
        this.brand = brand;
        this.model = model;
        this.passengerSeats = passengerSeats;
        this.color = color;
    }

    public void update(String registrationNumber, String brand, String model, int passengerSeats, String color) {
        this.registrationNumber = registrationNumber;
        this.brand = brand;
        this.model = model;
        this.passengerSeats = passengerSeats;
        this.color = color;
    }

    public Long getId() { return id; }
    public AppUser getOwner() { return owner; }
    public String getRegistrationNumber() { return registrationNumber; }
    public String getBrand() { return brand; }
    public String getModel() { return model; }
    public int getPassengerSeats() { return passengerSeats; }
    public String getColor() { return color; }
}
