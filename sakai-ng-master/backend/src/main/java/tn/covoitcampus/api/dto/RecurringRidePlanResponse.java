package tn.covoitcampus.api.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import tn.covoitcampus.api.model.RecurringRidePlan;

public record RecurringRidePlanResponse(Long id, String departure, String destination, List<String> daysOfWeek,
        LocalDate startDate, LocalDate endDate, LocalTime departureTime, int totalSeats, BigDecimal pricePerSeat,
        String notes, boolean active, int generatedRides) {
    public static RecurringRidePlanResponse from(RecurringRidePlan plan, int generatedRides) {
        return new RecurringRidePlanResponse(plan.getId(), plan.getDeparture(), plan.getDestination(),
            List.of(plan.getDaysOfWeek().split(",")), plan.getStartDate(), plan.getEndDate(), plan.getDepartureTime(),
            plan.getTotalSeats(), plan.getPricePerSeat(), plan.getNotes(), plan.isActive(), generatedRides);
    }
}
