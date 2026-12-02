package tn.covoitcampus.api.dto;
import jakarta.validation.constraints.*;
import tn.covoitcampus.api.model.UserRole;
public record CreateUserRequest(@NotBlank @Size(max=100) String fullName,@NotBlank @Email @Size(max=180) String email,@NotBlank @Size(min=8,max=72) String password,@Size(max=30) String phone,@NotBlank @Size(max=120) String institution,UserRole role) {}