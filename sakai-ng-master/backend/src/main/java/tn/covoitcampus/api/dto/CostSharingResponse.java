package tn.covoitcampus.api.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record CostSharingResponse(Long rideId, String departure, String destination, LocalDateTime departureAt,
        String driverName, BigDecimal totalExpenses, int participantCount, int yourSeats, BigDecimal yourShare,
        List<RideExpenseResponse> expenses) {}
