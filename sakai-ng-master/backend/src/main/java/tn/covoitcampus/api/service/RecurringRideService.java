package tn.covoitcampus.api.service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.covoitcampus.api.dto.CreateRecurringRideRequest;
import tn.covoitcampus.api.dto.RecurringRidePlanResponse;
import tn.covoitcampus.api.model.AppUser;
import tn.covoitcampus.api.model.RecurringRidePlan;
import tn.covoitcampus.api.model.Ride;
import tn.covoitcampus.api.model.UserRole;
import tn.covoitcampus.api.model.Vehicle;
import tn.covoitcampus.api.repository.RecurringRidePlanRepository;
import tn.covoitcampus.api.repository.RideRepository;

@Service
public class RecurringRideService {
    private static final int PUBLISH_AHEAD_DAYS = 14;
    private static final int MAX_PLAN_DAYS = 180;
    private final RecurringRidePlanRepository plans;
    private final RideRepository rides;
    private final UserService users;
    private final VehicleService vehicles;
    private final FavoriteRouteService favorites;

    public RecurringRideService(RecurringRidePlanRepository plans, RideRepository rides, UserService users,
            VehicleService vehicles, FavoriteRouteService favorites) {
        this.plans = plans; this.rides = rides; this.users = users; this.vehicles = vehicles; this.favorites = favorites;
    }

    @Transactional(readOnly = true)
    public List<RecurringRidePlanResponse> list(Long driverId) {
        requireDriver(driverId);
        return plans.findByDriverIdOrderByStartDateDesc(driverId).stream().map(this::response).toList();
    }

    @Transactional
    public RecurringRidePlanResponse create(Long driverId, CreateRecurringRideRequest request) {
        AppUser driver = requireDriver(driverId);
        String departure = clean(request.departure());
        String destination = clean(request.destination());
        if (departure.equalsIgnoreCase(destination)) badRequest("Le départ et la destination doivent être différents");
        if (request.endDate().isBefore(request.startDate())) badRequest("La date de fin doit suivre la date de début");
        if (request.endDate().isAfter(request.startDate().plusDays(MAX_PLAN_DAYS))) badRequest("Une série ne peut pas dépasser 180 jours");
        Set<DayOfWeek> weekdays = request.daysOfWeek().stream().map(this::parseDay).collect(Collectors.toCollection(TreeSet::new));
        String days = weekdays.stream().map(Enum::name).collect(Collectors.joining(","));
        Vehicle vehicle = request.vehicleId() == null ? null : vehicles.requireOwned(request.vehicleId(), driverId);
        if (vehicle != null && request.totalSeats() > vehicle.getPassengerSeats()) badRequest("Le nombre de places dépasse la capacité du véhicule");
        RecurringRidePlan plan = plans.save(new RecurringRidePlan(driver, vehicle, departure, destination, days,
            request.startDate(), request.endDate(), request.departureTime(), request.totalSeats(), request.pricePerSeat(), cleanNullable(request.notes())));
        generateUpcoming(plan, LocalDate.now());
        return response(plan);
    }

    @Transactional
    public RecurringRidePlanResponse setActive(Long driverId, Long planId, boolean active) {
        requireDriver(driverId);
        RecurringRidePlan plan = plans.findByIdAndDriverId(planId, driverId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Série introuvable"));
        plan.setActive(active);
        if (active) generateUpcoming(plan, LocalDate.now());
        return response(plan);
    }

    @Scheduled(cron = "0 10 3 * * *", zone = "Africa/Tunis")
    @Transactional
    public void publishUpcomingOccurrences() {
        LocalDate today = LocalDate.now();
        plans.findAll().stream().filter(RecurringRidePlan::isActive).forEach(plan -> generateUpcoming(plan, today));
    }

    private void generateUpcoming(RecurringRidePlan plan, LocalDate from) {
        LocalDate first = from.isAfter(plan.getStartDate()) ? from : plan.getStartDate();
        LocalDate last = from.plusDays(PUBLISH_AHEAD_DAYS);
        if (last.isAfter(plan.getEndDate())) last = plan.getEndDate();
        Set<DayOfWeek> weekdays = Arrays.stream(plan.getDaysOfWeek().split(",")).map(DayOfWeek::valueOf).collect(Collectors.toSet());
        for (LocalDate date = first; !date.isAfter(last); date = date.plusDays(1)) {
            if (!weekdays.contains(date.getDayOfWeek())) continue;
            LocalDateTime departureAt = LocalDateTime.of(date, plan.getDepartureTime());
            if (!departureAt.isAfter(LocalDateTime.now())) continue;
            if (rides.existsByRecurringPlanIdAndDepartureAtBetween(plan.getId(), date.atStartOfDay(), date.atTime(LocalTime.MAX))) continue;
            Ride ride = rides.save(new Ride(plan.getDriver(), plan.getVehicle(), plan.getDeparture(), plan.getDestination(),
                departureAt, plan.getTotalSeats(), plan.getPricePerSeat(), plan.getNotes(), plan));
            favorites.notifyMatchingPassengers(ride);
        }
    }

    private RecurringRidePlanResponse response(RecurringRidePlan plan) {
        int generated = rides.findByRecurringPlanIdOrderByDepartureAtAsc(plan.getId()).size();
        return RecurringRidePlanResponse.from(plan, generated);
    }
    private DayOfWeek parseDay(String value) {
        try { return DayOfWeek.valueOf(value.trim().toUpperCase(Locale.ROOT)); }
        catch (RuntimeException exception) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Jour invalide : " + value); }
    }
    private AppUser requireDriver(Long id) {
        AppUser user = users.requireUser(id);
        if (user.getRole() != UserRole.CONDUCTEUR) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette fonction est réservée aux conducteurs");
        return user;
    }
    private String clean(String value) { return value.trim().replaceAll("\\s+", " "); }
    private String cleanNullable(String value) { return value == null || value.isBlank() ? null : clean(value); }
    private void badRequest(String message) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message); }
}
