package tn.covoitcampus.api.dto;

import jakarta.validation.constraints.Size;
import tn.covoitcampus.api.model.ReportStatus;

public record UpdateReportStatusRequest(ReportStatus status, @Size(max = 1000) String adminNote) {}
