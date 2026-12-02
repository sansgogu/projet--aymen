package tn.covoitcampus.api.controller;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import tn.covoitcampus.api.dto.CreateReportRequest;
import tn.covoitcampus.api.dto.ReportResponse;
import tn.covoitcampus.api.dto.UpdateReportStatusRequest;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.ReportService;

@RestController
@RequestMapping("/api/reports")
public class ReportController {
    private final ReportService reports;
    public ReportController(ReportService reports) { this.reports = reports; }
    @GetMapping public List<ReportResponse> mine(@AuthenticationPrincipal AuthPrincipal actor) { return reports.mine(actor.id()); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public ReportResponse create(@AuthenticationPrincipal AuthPrincipal actor, @Valid @RequestBody CreateReportRequest request) { return reports.create(actor.id(), request); }
    @GetMapping("/admin") public List<ReportResponse> all() { return reports.all(); }
    @PatchMapping("/{id}/status")
    public ReportResponse update(@PathVariable Long id, @Valid @RequestBody UpdateReportStatusRequest request) { return reports.updateStatus(id, request); }
}
