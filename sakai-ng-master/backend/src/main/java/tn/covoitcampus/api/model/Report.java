package tn.covoitcampus.api.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "reports", indexes = @Index(name = "idx_reports_status_created", columnList = "status, created_at"))
public class Report {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "reporter_id", nullable = false) private AppUser reporter;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private ReportTargetType targetType;
    @Column(nullable = false) private Long targetId;
    @Column(nullable = false, length = 100) private String reason;
    @Column(nullable = false, length = 2000) private String details;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private ReportStatus status = ReportStatus.OPEN;
    @Column(nullable = false, updatable = false) private Instant createdAt = Instant.now();
    @Column(length = 1000) private String adminNote;

    protected Report() {}
    public Report(AppUser reporter, ReportTargetType targetType, Long targetId, String reason, String details) {
        this.reporter = reporter; this.targetType = targetType; this.targetId = targetId; this.reason = reason; this.details = details;
    }
    public void updateStatus(ReportStatus status, String adminNote) { this.status = status; this.adminNote = adminNote; }
    public Long getId() { return id; } public AppUser getReporter() { return reporter; }
    public ReportTargetType getTargetType() { return targetType; } public Long getTargetId() { return targetId; }
    public String getReason() { return reason; } public String getDetails() { return details; }
    public ReportStatus getStatus() { return status; } public Instant getCreatedAt() { return createdAt; }
    public String getAdminNote() { return adminNote; }
}
