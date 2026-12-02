package tn.covoitcampus.api.dto;

import jakarta.validation.constraints.NotNull;
import tn.covoitcampus.api.model.UserRole;

public record UpdateUserRoleRequest(@NotNull UserRole role) {}
