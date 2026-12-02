package tn.covoitcampus.api.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.covoitcampus.api.model.Report;

public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findByReporterIdOrderByCreatedAtDesc(Long reporterId);
    List<Report> findAllByOrderByCreatedAtDesc();
}
