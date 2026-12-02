package tn.covoitcampus.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import tn.covoitcampus.api.model.ReportTargetType;

public record CreateReportRequest(
    @NotNull ReportTargetType targetType,
    @NotNull @Positive Long targetId,
    @NotBlank @Size(max = 100) String reason,
    @NotBlank @Size(max = 2000) String details
) {}
