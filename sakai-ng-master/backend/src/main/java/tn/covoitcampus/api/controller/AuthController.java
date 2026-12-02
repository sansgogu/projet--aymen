package tn.covoitcampus.api.controller;
import tn.covoitcampus.api.dto.*;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.AuthService;
import tn.covoitcampus.api.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/auth")
public class AuthController {
 private final AuthService auth; private final UserService users;
 public AuthController(AuthService auth,UserService users){this.auth=auth;this.users=users;}
 @PostMapping("/signup") @ResponseStatus(HttpStatus.CREATED) public AuthResponse signup(@Valid @RequestBody CreateUserRequest request){return auth.register(request);}
 @PostMapping("/signin") public AuthResponse signin(@Valid @RequestBody SignInRequest request){return auth.signIn(request);}
 @GetMapping("/me") public UserResponse me(@AuthenticationPrincipal AuthPrincipal principal){return users.findById(principal.id());}
}