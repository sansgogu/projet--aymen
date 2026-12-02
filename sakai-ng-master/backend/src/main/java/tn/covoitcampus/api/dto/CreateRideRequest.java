package tn.covoitcampus.api.dto;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record CreateRideRequest(@NotBlank @Size(max=120) String departure,@NotBlank @Size(max=120) String destination,@NotNull @Future LocalDateTime departureAt,@Min(1) @Max(8) int totalSeats,@DecimalMin("0.00") BigDecimal pricePerSeat,@Size(max=500) String notes,boolean recurring,Long vehicleId) {}
