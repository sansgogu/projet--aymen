package tn.covoitcampus.api.dto;

import tn.covoitcampus.api.model.Vehicle;

public record VehicleResponse(Long id, String registrationNumber, String brand, String model, int passengerSeats, String color) {
    public static VehicleResponse from(Vehicle vehicle) {
        return new VehicleResponse(vehicle.getId(), vehicle.getRegistrationNumber(), vehicle.getBrand(), vehicle.getModel(), vehicle.getPassengerSeats(), vehicle.getColor());
    }
}
