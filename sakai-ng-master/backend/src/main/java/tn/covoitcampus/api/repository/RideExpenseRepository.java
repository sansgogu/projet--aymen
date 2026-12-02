package tn.covoitcampus.api.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.covoitcampus.api.model.RideExpense;

public interface RideExpenseRepository extends JpaRepository<RideExpense, Long> {
    List<RideExpense> findByRideIdOrderByCreatedAtDesc(Long rideId);
}
