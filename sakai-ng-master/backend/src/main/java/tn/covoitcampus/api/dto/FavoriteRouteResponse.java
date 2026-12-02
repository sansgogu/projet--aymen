package tn.covoitcampus.api.dto;

import java.time.Instant;
import tn.covoitcampus.api.model.FavoriteRoute;

public record FavoriteRouteResponse(Long id, String departure, String destination, Instant createdAt) {
    public static FavoriteRouteResponse from(FavoriteRoute route) {
        return new FavoriteRouteResponse(route.getId(), route.getDeparture(), route.getDestination(), route.getCreatedAt());
    }
}
