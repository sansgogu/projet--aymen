package tn.covoitcampus.api.model;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="app_users",uniqueConstraints=@UniqueConstraint(name="uk_app_users_email",columnNames="email"))
public class AppUser {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false,length=100) private String fullName;
 @Column(nullable=false,length=180) private String email;
 @Column(length=100) private String passwordHash;
 @Column(length=30) private String phone;
 @Column(nullable=false,length=120) private String institution;
 @Enumerated(EnumType.STRING) @Column(nullable=false,length=24) private UserRole role=UserRole.PASSAGER;
 @Column(nullable=false,updatable=false) private Instant createdAt=Instant.now();
 protected AppUser() {}
 public AppUser(String fullName,String email,String passwordHash,String phone,String institution,UserRole role){this.fullName=fullName;this.email=email;this.passwordHash=passwordHash;this.phone=phone;this.institution=institution;this.role=role;}
 public void resetAdminCredentials(String passwordHash){this.passwordHash=passwordHash;this.role=UserRole.ADMINISTRATEUR;}
 public void setRole(UserRole role){this.role=role;}
 public Long getId(){return id;} public String getFullName(){return fullName;} public String getEmail(){return email;} public String getPasswordHash(){return passwordHash;} public String getPhone(){return phone;} public String getInstitution(){return institution;} public UserRole getRole(){return role;} public Instant getCreatedAt(){return createdAt;}
}
