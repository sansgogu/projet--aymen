package tn.covoitcampus.api.service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.covoitcampus.api.dto.CreateReportRequest;
import tn.covoitcampus.api.dto.ReportResponse;
import tn.covoitcampus.api.dto.UpdateReportStatusRequest;
import tn.covoitcampus.api.model.AppUser;
import tn.covoitcampus.api.model.Report;
import tn.covoitcampus.api.model.ReportStatus;
import tn.covoitcampus.api.model.ReportTargetType;
import tn.covoitcampus.api.model.UserRole;
import tn.covoitcampus.api.repository.ReportRepository;

@Service
public class ReportService {
    private final ReportRepository reports;
    private final UserService users;
    private final RideService rides;

    public ReportService(ReportRepository reports, UserService users, RideService rides) {
        this.reports = reports; this.users = users; this.rides = rides;
    }

    @Transactional(readOnly = true)
    public List<ReportResponse> mine(Long reporterId) {
        requireMember(reporterId);
        return reports.findByReporterIdOrderByCreatedAtDesc(reporterId).stream().map(ReportResponse::from).toList();
    }

    @Transactional
    public ReportResponse create(Long reporterId, CreateReportRequest request) {
        AppUser reporter = requireMember(reporterId);
        if (request.targetType() == ReportTargetType.USER) {
            AppUser target = users.requireUser(request.targetId());
            if (target.getId().equals(reporterId)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tu ne peux pas signaler ton propre compte");
        } else if (request.targetType() == ReportTargetType.RIDE) {
            rides.requireRide(request.targetId());
        }
        Report report = reports.save(new Report(reporter, request.targetType(), request.targetId(), clean(request.reason()), clean(request.details())));
        return ReportResponse.from(report);
    }

    @Transactional(readOnly = true)
    public List<ReportResponse> all() { return reports.findAllByOrderByCreatedAtDesc().stream().map(ReportResponse::from).toList(); }

    @Transactional
    public ReportResponse updateStatus(Long id, UpdateReportStatusRequest request) {
        if (request.status() == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le statut est obligatoire");
        Report report = reports.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Signalement introuvable"));
        report.updateStatus(request.status(), request.adminNote() == null || request.adminNote().isBlank() ? null : clean(request.adminNote()));
        return ReportResponse.from(report);
    }

    private AppUser requireMember(Long userId) {
        AppUser user = users.requireUser(userId);
        if (user.getRole() != UserRole.CONDUCTEUR && user.getRole() != UserRole.PASSAGER)
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Les signalements sont réservés aux conducteurs et passagers");
        return user;
    }
    private String clean(String value) { return value.trim().replaceAll("\\s+", " "); }
}
