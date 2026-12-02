package tn.covoitcampus.api.dto;

import java.time.Instant;
import tn.covoitcampus.api.model.Report;
import tn.covoitcampus.api.model.ReportStatus;
import tn.covoitcampus.api.model.ReportTargetType;

public record ReportResponse(Long id, Long reporterId, String reporterName, ReportTargetType targetType, Long targetId,
        String reason, String details, ReportStatus status, Instant createdAt, String adminNote) {
    public static ReportResponse from(Report report) {
        return new ReportResponse(report.getId(), report.getReporter().getId(), report.getReporter().getFullName(),
            report.getTargetType(), report.getTargetId(), report.getReason(), report.getDetails(), report.getStatus(),
            report.getCreatedAt(), report.getAdminNote());
    }
}
