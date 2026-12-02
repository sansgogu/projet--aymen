package tn.covoitcampus.api.controller;
import tn.covoitcampus.api.dto.*;
import tn.covoitcampus.api.model.UserRole;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.*;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/rides")
public class RideController {
 private final RideService rides; private final BookingService bookings;
 public RideController(RideService rides,BookingService bookings){this.rides=rides;this.bookings=bookings;}
 @GetMapping public List<RideResponse> search(@RequestParam(required=false) String departure,@RequestParam(required=false) String destination,@RequestParam(required=false) LocalDate date){return rides.search(departure,destination,date);}
 @GetMapping("/mine") public List<RideResponse> mine(@AuthenticationPrincipal AuthPrincipal user){return rides.mine(user.id());}
 @GetMapping("/{id}") public RideResponse findById(@PathVariable Long id){return rides.findById(id);}
 @PostMapping @ResponseStatus(HttpStatus.CREATED) public RideResponse create(@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody CreateRideRequest request){return rides.create(request,user.id());}
 @PutMapping("/{id}") public RideResponse update(@PathVariable Long id,@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody CreateRideRequest request){return rides.update(id,request,user.id());}
 @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void cancel(@PathVariable Long id,@AuthenticationPrincipal AuthPrincipal user){rides.cancel(id,user.id(),user.role());}
 @PatchMapping("/{id}/complete") public RideResponse complete(@PathVariable Long id,@AuthenticationPrincipal AuthPrincipal user){return rides.complete(id,user.id());}
 @PatchMapping("/{id}/delay") public RideResponse reportDelay(@PathVariable Long id,@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody DelayRideRequest request){return rides.reportDelay(id,request,user.id());}
 @PostMapping("/{id}/bookings") @ResponseStatus(HttpStatus.CREATED) public BookingResponse requestBooking(@PathVariable Long id,@AuthenticationPrincipal AuthPrincipal user,@Valid @RequestBody CreateBookingRequest request){return bookings.request(id,user.id(),request);}
}
