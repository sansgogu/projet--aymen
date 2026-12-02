package tn.covoitcampus.api.service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.covoitcampus.api.dto.FavoriteRouteRequest;
import tn.covoitcampus.api.dto.FavoriteRouteResponse;
import tn.covoitcampus.api.model.AppUser;
import tn.covoitcampus.api.model.FavoriteRoute;
import tn.covoitcampus.api.model.Ride;
import tn.covoitcampus.api.model.UserRole;
import tn.covoitcampus.api.repository.FavoriteRouteRepository;

@Service
public class FavoriteRouteService {
    private final FavoriteRouteRepository favorites;
    private final UserService users;
    private final NotificationService notifications;

    public FavoriteRouteService(FavoriteRouteRepository favorites, UserService users, NotificationService notifications) {
        this.favorites = favorites;
        this.users = users;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<FavoriteRouteResponse> list(Long ownerId) {
        requirePassenger(ownerId);
        return favorites.findByOwnerIdOrderByCreatedAtDesc(ownerId).stream().map(FavoriteRouteResponse::from).toList();
    }

    @Transactional
    public FavoriteRouteResponse create(Long ownerId, FavoriteRouteRequest request) {
        AppUser owner = requirePassenger(ownerId);
        String departure = clean(request.departure());
        String destination = clean(request.destination());
        if (departure.equalsIgnoreCase(destination)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le départ et la destination doivent être différents");
        if (favorites.existsByOwnerIdAndDepartureIgnoreCaseAndDestinationIgnoreCase(ownerId, departure, destination))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cet itinéraire est déjà enregistré dans tes favoris");
        return FavoriteRouteResponse.from(favorites.save(new FavoriteRoute(owner, departure, destination)));
    }

    @Transactional
    public void delete(Long ownerId, Long favoriteId) {
        requirePassenger(ownerId);
        FavoriteRoute favorite = favorites.findByIdAndOwnerId(favoriteId, ownerId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Itinéraire favori introuvable"));
        favorites.delete(favorite);
    }

    @Transactional
    public void notifyMatchingPassengers(Ride ride) {
        favorites.findMatches(ride.getDeparture(), ride.getDestination()).stream()
            .map(favorite -> favorite.getOwner().getId()).distinct()
            .forEach(ownerId -> notifications.create(ownerId, "Nouveau trajet pour ton itinéraire favori",
                ride.getDeparture() + " → " + ride.getDestination() + " · " + ride.getDepartureAt(), null));
    }

    private AppUser requirePassenger(Long userId) {
        AppUser user = users.requireUser(userId);
        if (user.getRole() != UserRole.PASSAGER) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Les favoris sont réservés aux passagers");
        return user;
    }

    private String clean(String value) { return value.trim().replaceAll("\\s+", " "); }
}
