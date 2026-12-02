package tn.covoitcampus.api.service;
import tn.covoitcampus.api.dto.*;
import tn.covoitcampus.api.model.*;
import tn.covoitcampus.api.repository.UserRepository;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
@Service
public class UserService {
 private final UserRepository users; private final PasswordEncoder passwordEncoder;
 public UserService(UserRepository users,PasswordEncoder passwordEncoder){this.users=users;this.passwordEncoder=passwordEncoder;}
 @Transactional public UserResponse create(CreateUserRequest req){
  String email=req.email().trim().toLowerCase(Locale.ROOT);
  if(users.existsByEmailIgnoreCase(email))throw new ResponseStatusException(HttpStatus.CONFLICT,"Cette adresse e-mail est déjà utilisée");
  UserRole role=req.role()==null?UserRole.PASSAGER:req.role();
  if(role==UserRole.ADMINISTRATEUR)throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Le rôle administrateur ne peut pas être créé par inscription publique");
  AppUser user=new AppUser(req.fullName().trim(),email,passwordEncoder.encode(req.password()),req.phone(),req.institution().trim(),role);
  return UserResponse.from(users.save(user));
 }
 @Transactional(readOnly=true) public UserResponse findById(Long id){return UserResponse.from(requireUser(id));}
 @Transactional(readOnly=true) public java.util.List<UserResponse> all(){return users.findAllByOrderByCreatedAtDesc().stream().map(UserResponse::from).toList();}
 @Transactional public UserResponse updateRole(Long id,UserRole role,Long actorId){
  AppUser target=requireUser(id);
  if(target.getId().equals(actorId))throw new ResponseStatusException(HttpStatus.CONFLICT,"Tu ne peux pas modifier ton propre rôle administrateur");
  if(target.getRole()==UserRole.ADMINISTRATEUR&&role!=UserRole.ADMINISTRATEUR&&users.countByRole(UserRole.ADMINISTRATEUR)<=1)
   throw new ResponseStatusException(HttpStatus.CONFLICT,"Il doit rester au moins un administrateur");
  target.setRole(role);return UserResponse.from(target);
 }
 @Transactional(readOnly=true) public AppUser requireUser(Long id){return users.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Utilisateur introuvable"));}
}
