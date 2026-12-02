package tn.covoitcampus.api.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Set;

public record CreateRecurringRideRequest(
    @NotBlank @Size(max = 120) String departure,
    @NotBlank @Size(max = 120) String destination,
    @NotEmpty Set<@NotBlank String> daysOfWeek,
    @NotNull @FutureOrPresent LocalDate startDate,
    @NotNull @FutureOrPresent LocalDate endDate,
    @NotNull LocalTime departureTime,
    @Min(1) @Max(8) int totalSeats,
    @DecimalMin("0.00") BigDecimal pricePerSeat,
    @Size(max = 500) String notes,
    Long vehicleId
) {}
