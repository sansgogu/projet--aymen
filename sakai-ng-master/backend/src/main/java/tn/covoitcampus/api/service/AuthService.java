package tn.covoitcampus.api.service;
import tn.covoitcampus.api.dto.*;
import tn.covoitcampus.api.model.AppUser;
import tn.covoitcampus.api.repository.UserRepository;
import tn.covoitcampus.api.security.*;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
@Service
public class AuthService {
 private final UserService users; private final UserRepository repository; private final AuthenticationManager authenticationManager; private final AppUserDetailsService details; private final JwtService jwt;
 public AuthService(UserService users,UserRepository repository,AuthenticationManager authenticationManager,AppUserDetailsService details,JwtService jwt){this.users=users;this.repository=repository;this.authenticationManager=authenticationManager;this.details=details;this.jwt=jwt;}
 @Transactional public AuthResponse register(CreateUserRequest request){UserResponse user=users.create(request);return tokenFor(repository.findById(user.id()).orElseThrow());}
 @Transactional(readOnly=true) public AuthResponse signIn(SignInRequest request){
  String email=request.email().trim().toLowerCase(Locale.ROOT);
  try{authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email,request.password()));}
  catch(AuthenticationException ex){throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Adresse e-mail ou mot de passe incorrect");}
  AppUser user=repository.findByEmailIgnoreCase(email).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Adresse e-mail ou mot de passe incorrect"));
  return tokenFor(user);
 }
 private AuthResponse tokenFor(AppUser user){UserDetails loaded=details.loadUserByUsername(user.getEmail());AuthPrincipal principal=(AuthPrincipal)loaded;return new AuthResponse(jwt.generate(principal),"Bearer",jwt.expirationMillis(),UserResponse.from(user));}
}