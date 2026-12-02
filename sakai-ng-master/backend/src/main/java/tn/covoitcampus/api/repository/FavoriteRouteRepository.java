package tn.covoitcampus.api.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import tn.covoitcampus.api.model.FavoriteRoute;

public interface FavoriteRouteRepository extends JpaRepository<FavoriteRoute, Long> {
    List<FavoriteRoute> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    Optional<FavoriteRoute> findByIdAndOwnerId(Long id, Long ownerId);
    boolean existsByOwnerIdAndDepartureIgnoreCaseAndDestinationIgnoreCase(Long ownerId, String departure, String destination);

    @Query("select f from FavoriteRoute f where lower(:departure) like concat('%', lower(f.departure), '%') and lower(:destination) like concat('%', lower(f.destination), '%')")
    List<FavoriteRoute> findMatches(@Param("departure") String departure, @Param("destination") String destination);
}
