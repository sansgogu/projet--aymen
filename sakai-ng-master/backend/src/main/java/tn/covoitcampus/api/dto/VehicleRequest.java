package tn.covoitcampus.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record VehicleRequest(
    @NotBlank @Size(max = 20) String registrationNumber,
    @NotBlank @Size(max = 50) String brand,
    @NotBlank @Size(max = 60) String model,
    @Min(1) @Max(8) int passengerSeats,
    @Size(max = 30) String color
) {}
