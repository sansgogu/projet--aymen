package tn.covoitcampus.api.service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.covoitcampus.api.dto.VehicleRequest;
import tn.covoitcampus.api.dto.VehicleResponse;
import tn.covoitcampus.api.model.AppUser;
import tn.covoitcampus.api.model.UserRole;
import tn.covoitcampus.api.model.Vehicle;
import tn.covoitcampus.api.repository.RideRepository;
import tn.covoitcampus.api.repository.VehicleRepository;

@Service
public class VehicleService {
    private final VehicleRepository vehicles;
    private final RideRepository rides;
    private final UserService users;

    public VehicleService(VehicleRepository vehicles, RideRepository rides, UserService users) {
        this.vehicles = vehicles;
        this.rides = rides;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<VehicleResponse> list(Long ownerId) {
        requireDriver(ownerId);
        return vehicles.findByOwnerIdOrderByIdDesc(ownerId).stream().map(VehicleResponse::from).toList();
    }

    @Transactional
    public VehicleResponse create(Long ownerId, VehicleRequest request) {
        AppUser owner = requireDriver(ownerId);
        String registration = normalizeRegistration(request.registrationNumber());
        if (vehicles.existsByRegistrationNumberIgnoreCase(registration)) conflict("Cette immatriculation est déjà enregistrée");
        Vehicle saved = vehicles.save(new Vehicle(owner, registration, clean(request.brand()), clean(request.model()), request.passengerSeats(), cleanNullable(request.color())));
        return VehicleResponse.from(saved);
    }

    @Transactional
    public VehicleResponse update(Long ownerId, Long vehicleId, VehicleRequest request) {
        requireDriver(ownerId);
        Vehicle vehicle = requireOwned(vehicleId, ownerId);
        String registration = normalizeRegistration(request.registrationNumber());
        if (vehicles.existsByRegistrationNumberIgnoreCaseAndIdNot(registration, vehicleId)) conflict("Cette immatriculation est déjà enregistrée");
        vehicle.update(registration, clean(request.brand()), clean(request.model()), request.passengerSeats(), cleanNullable(request.color()));
        return VehicleResponse.from(vehicle);
    }

    @Transactional
    public void delete(Long ownerId, Long vehicleId) {
        requireDriver(ownerId);
        Vehicle vehicle = requireOwned(vehicleId, ownerId);
        if (rides.existsByVehicleId(vehicleId)) conflict("Ce véhicule est utilisé par un trajet et ne peut pas être supprimé");
        vehicles.delete(vehicle);
    }

    @Transactional(readOnly = true)
    public Vehicle requireOwned(Long vehicleId, Long ownerId) {
        return vehicles.findByIdAndOwnerId(vehicleId, ownerId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Véhicule introuvable"));
    }

    private AppUser requireDriver(Long userId) {
        AppUser user = users.requireUser(userId);
        if (user.getRole() != UserRole.CONDUCTEUR) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette fonction est réservée aux conducteurs");
        return user;
    }

    private String normalizeRegistration(String value) { return value.trim().toUpperCase(); }
    private String clean(String value) { return value.trim(); }
    private String cleanNullable(String value) { return value == null || value.isBlank() ? null : value.trim(); }
    private void conflict(String message) { throw new ResponseStatusException(HttpStatus.CONFLICT, message); }
}
