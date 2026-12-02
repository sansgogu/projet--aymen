package tn.covoitcampus.api.controller;
import tn.covoitcampus.api.dto.*;
import tn.covoitcampus.api.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import tn.covoitcampus.api.security.AuthPrincipal;
@RestController @RequestMapping("/api/users")
public class UserController {
 private final UserService users; public UserController(UserService users){this.users=users;}
 @PostMapping @ResponseStatus(HttpStatus.CREATED) public UserResponse create(@Valid @RequestBody CreateUserRequest request){return users.create(request);}
 @GetMapping("/{id}") public UserResponse findById(@PathVariable Long id){return users.findById(id);}
 @GetMapping public java.util.List<UserResponse> all(){return users.all();}
 @PatchMapping("/{id}/role") public UserResponse updateRole(@PathVariable Long id,@AuthenticationPrincipal AuthPrincipal actor,@Valid @RequestBody UpdateUserRoleRequest request){return users.updateRole(id,request.role(),actor.id());}
}
