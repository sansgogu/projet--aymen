package tn.covoitcampus.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CampusRequest(@NotBlank @Size(max = 120) String name, @NotBlank @Size(max = 120) String city,
        @NotBlank @Size(max = 240) String address) {}
