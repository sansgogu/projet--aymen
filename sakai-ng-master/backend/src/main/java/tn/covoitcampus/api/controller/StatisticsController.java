package tn.covoitcampus.api.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.covoitcampus.api.dto.AdminStatisticsResponse;
import tn.covoitcampus.api.dto.DriverStatisticsResponse;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.StatisticsService;

@RestController
@RequestMapping("/api/statistics")
public class StatisticsController {
    private final StatisticsService statistics;

    public StatisticsController(StatisticsService statistics) { this.statistics = statistics; }

    @GetMapping("/me")
    public DriverStatisticsResponse mine(@AuthenticationPrincipal AuthPrincipal actor) {
        return statistics.forDriver(actor.id(), actor.role());
    }

    @GetMapping("/global")
    public AdminStatisticsResponse global(@AuthenticationPrincipal AuthPrincipal actor) {
        return statistics.global(actor.role());
    }
}
