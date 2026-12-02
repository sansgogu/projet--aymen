package tn.covoitcampus.api.dto;
import java.time.Instant;
import tn.covoitcampus.api.model.*;
public record UserResponse(Long id,String fullName,String email,String phone,String institution,UserRole role,Instant createdAt){
 public static UserResponse from(AppUser u){return new UserResponse(u.getId(),u.getFullName(),u.getEmail(),u.getPhone(),u.getInstitution(),u.getRole(),u.getCreatedAt());}
}