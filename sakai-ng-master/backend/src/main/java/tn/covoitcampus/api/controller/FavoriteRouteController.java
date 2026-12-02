package tn.covoitcampus.api.controller;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tn.covoitcampus.api.dto.FavoriteRouteRequest;
import tn.covoitcampus.api.dto.FavoriteRouteResponse;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.FavoriteRouteService;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteRouteController {
    private final FavoriteRouteService favorites;

    public FavoriteRouteController(FavoriteRouteService favorites) { this.favorites = favorites; }

    @GetMapping
    public List<FavoriteRouteResponse> list(@AuthenticationPrincipal AuthPrincipal actor) { return favorites.list(actor.id()); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public FavoriteRouteResponse create(@AuthenticationPrincipal AuthPrincipal actor, @Valid @RequestBody FavoriteRouteRequest request) {
        return favorites.create(actor.id(), request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthPrincipal actor, @PathVariable Long id) { favorites.delete(actor.id(), id); }
}
