package tn.covoitcampus.api.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.covoitcampus.api.model.Campus;

public interface CampusRepository extends JpaRepository<Campus, Long> {
    List<Campus> findByActiveTrueOrderByCityAscNameAsc();
    List<Campus> findAllByOrderByCityAscNameAsc();
    boolean existsByNameIgnoreCaseAndCityIgnoreCase(String name, String city);
    boolean existsByNameIgnoreCaseAndCityIgnoreCaseAndIdNot(String name, String city, Long id);
}
