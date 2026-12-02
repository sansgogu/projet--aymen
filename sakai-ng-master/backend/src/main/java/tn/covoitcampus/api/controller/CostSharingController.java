package tn.covoitcampus.api.controller;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tn.covoitcampus.api.dto.CostSharingResponse;
import tn.covoitcampus.api.dto.CreateRideExpenseRequest;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.CostSharingService;

@RestController
@RequestMapping("/api/cost-sharing/rides/{rideId}")
public class CostSharingController {
    private final CostSharingService costSharing;
    public CostSharingController(CostSharingService costSharing) { this.costSharing = costSharing; }
    @GetMapping public CostSharingResponse summary(@PathVariable Long rideId, @AuthenticationPrincipal AuthPrincipal actor) {
        return costSharing.summary(rideId, actor.id(), actor.role());
    }
    @PostMapping("/expenses") public CostSharingResponse add(@PathVariable Long rideId, @AuthenticationPrincipal AuthPrincipal actor,
            @Valid @RequestBody CreateRideExpenseRequest request) {
        return costSharing.add(rideId, actor.id(), actor.role(), request);
    }
}
