package tn.covoitcampus.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record DelayRideRequest(
    @Min(value = 5, message = "Le retard doit être d’au moins 5 minutes")
    @Max(value = 360, message = "Le retard ne peut pas dépasser 360 minutes")
    int delayMinutes,
    @Size(max = 300, message = "Le message ne peut pas dépasser 300 caractères")
    String message
) {}
