package tn.covoitcampus.api.controller;
import tn.covoitcampus.api.dto.*;
import tn.covoitcampus.api.model.UserRole;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.BookingService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/bookings")
public class BookingController {
 private final BookingService bookings; public BookingController(BookingService bookings){this.bookings=bookings;}
 @GetMapping("/passenger/{userId}") public List<BookingResponse> forPassenger(@PathVariable Long userId,@AuthenticationPrincipal AuthPrincipal actor){checkOwnerOrAdmin(userId,actor);return bookings.forPassenger(userId);}
 @GetMapping("/driver/{userId}") public List<BookingResponse> forDriver(@PathVariable Long userId,@AuthenticationPrincipal AuthPrincipal actor){checkOwnerOrAdmin(userId,actor);return bookings.forDriver(userId);}
 @PatchMapping("/{id}/status") public BookingResponse updateStatus(@PathVariable Long id,@AuthenticationPrincipal AuthPrincipal actor,@Valid @RequestBody UpdateBookingStatusRequest request){return bookings.updateStatus(id,request.status(),actor.id(),actor.role());}
 private void checkOwnerOrAdmin(Long userId,AuthPrincipal actor){if(!actor.id().equals(userId)&&actor.role()!=UserRole.ADMINISTRATEUR)throw new AccessDeniedException("Accès interdit");}
}