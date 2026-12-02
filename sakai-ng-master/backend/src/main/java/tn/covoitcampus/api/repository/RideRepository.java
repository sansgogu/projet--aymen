package tn.covoitcampus.api.repository;
import tn.covoitcampus.api.model.Ride;
import tn.covoitcampus.api.model.RideStatus;
import jakarta.persistence.LockModeType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
public interface RideRepository extends JpaRepository<Ride,Long>{
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select r from Ride r where r.id=:id") Optional<Ride> findByIdForUpdate(@Param("id") Long id);
 List<Ride> findByStatusAndDepartureAtAfterOrderByDepartureAtAsc(RideStatus status,LocalDateTime after);
 List<Ride> findByDriverIdOrderByDepartureAtDesc(Long driverId);
 List<Ride> findByRecurringPlanIdOrderByDepartureAtAsc(Long recurringPlanId);
 boolean existsByRecurringPlanIdAndDepartureAtBetween(Long recurringPlanId,LocalDateTime from,LocalDateTime to);
 List<Ride> findByStatusAndDepartureContainingIgnoreCaseAndDestinationContainingIgnoreCaseAndDepartureAtBetweenOrderByDepartureAtAsc(RideStatus status,String departure,String destination,LocalDateTime from,LocalDateTime to);
 boolean existsByVehicleId(Long vehicleId);
 long countByDriverId(Long driverId);
 long countByDriverIdAndStatus(Long driverId,RideStatus status);
 long countByStatus(RideStatus status);
}
