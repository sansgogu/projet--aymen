package tn.covoitcampus.api.controller;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tn.covoitcampus.api.dto.VehicleRequest;
import tn.covoitcampus.api.dto.VehicleResponse;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.VehicleService;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {
    private final VehicleService vehicles;

    public VehicleController(VehicleService vehicles) { this.vehicles = vehicles; }

    @GetMapping
    public List<VehicleResponse> list(@AuthenticationPrincipal AuthPrincipal actor) { return vehicles.list(actor.id()); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VehicleResponse create(@AuthenticationPrincipal AuthPrincipal actor, @Valid @RequestBody VehicleRequest request) {
        return vehicles.create(actor.id(), request);
    }

    @PutMapping("/{id}")
    public VehicleResponse update(@AuthenticationPrincipal AuthPrincipal actor, @PathVariable Long id, @Valid @RequestBody VehicleRequest request) {
        return vehicles.update(actor.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthPrincipal actor, @PathVariable Long id) { vehicles.delete(actor.id(), id); }
}
