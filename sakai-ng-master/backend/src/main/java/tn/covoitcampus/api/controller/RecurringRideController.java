package tn.covoitcampus.api.controller;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tn.covoitcampus.api.dto.CreateRecurringRideRequest;
import tn.covoitcampus.api.dto.RecurringRidePlanResponse;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.RecurringRideService;

@RestController
@RequestMapping("/api/recurring-rides")
public class RecurringRideController {
    private final RecurringRideService recurring;
    public RecurringRideController(RecurringRideService recurring) { this.recurring = recurring; }
    @GetMapping public List<RecurringRidePlanResponse> list(@AuthenticationPrincipal AuthPrincipal actor) { return recurring.list(actor.id()); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public RecurringRidePlanResponse create(@AuthenticationPrincipal AuthPrincipal actor, @Valid @RequestBody CreateRecurringRideRequest request) { return recurring.create(actor.id(), request); }
    @PatchMapping("/{id}/active")
    public RecurringRidePlanResponse setActive(@AuthenticationPrincipal AuthPrincipal actor, @PathVariable Long id, @RequestParam boolean active) { return recurring.setActive(actor.id(), id, active); }
}
