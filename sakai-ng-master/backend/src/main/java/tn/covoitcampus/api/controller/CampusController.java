package tn.covoitcampus.api.controller;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import tn.covoitcampus.api.dto.CampusRequest;
import tn.covoitcampus.api.dto.CampusResponse;
import tn.covoitcampus.api.service.CampusService;

@RestController
@RequestMapping("/api/campuses")
public class CampusController {
    private final CampusService campuses;
    public CampusController(CampusService campuses) { this.campuses = campuses; }
    @GetMapping public List<CampusResponse> active() { return campuses.active(); }
    @GetMapping("/admin") public List<CampusResponse> all() { return campuses.all(); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public CampusResponse create(@Valid @RequestBody CampusRequest request) { return campuses.create(request); }
    @PutMapping("/{id}") public CampusResponse update(@PathVariable Long id, @Valid @RequestBody CampusRequest request) { return campuses.update(id, request); }
    @PatchMapping("/{id}/active") public CampusResponse setActive(@PathVariable Long id, @RequestParam boolean active) { return campuses.setActive(id, active); }
}
