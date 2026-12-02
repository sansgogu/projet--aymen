package tn.covoitcampus.api.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.covoitcampus.api.model.RecurringRidePlan;

public interface RecurringRidePlanRepository extends JpaRepository<RecurringRidePlan, Long> {
    List<RecurringRidePlan> findByDriverIdOrderByStartDateDesc(Long driverId);
    Optional<RecurringRidePlan> findByIdAndDriverId(Long id, Long driverId);
}
