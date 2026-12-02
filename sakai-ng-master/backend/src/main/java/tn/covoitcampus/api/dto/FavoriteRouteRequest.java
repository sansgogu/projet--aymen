package tn.covoitcampus.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FavoriteRouteRequest(@NotBlank @Size(max = 120) String departure,
                                   @NotBlank @Size(max = 120) String destination) {}
