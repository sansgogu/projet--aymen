package tn.covoitcampus.api.service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.covoitcampus.api.dto.CampusRequest;
import tn.covoitcampus.api.dto.CampusResponse;
import tn.covoitcampus.api.model.Campus;
import tn.covoitcampus.api.repository.CampusRepository;

@Service
public class CampusService {
    private final CampusRepository campuses;
    public CampusService(CampusRepository campuses) { this.campuses = campuses; }

    @Transactional(readOnly = true) public List<CampusResponse> active() {
        return campuses.findByActiveTrueOrderByCityAscNameAsc().stream().map(CampusResponse::from).toList();
    }
    @Transactional(readOnly = true) public List<CampusResponse> all() {
        return campuses.findAllByOrderByCityAscNameAsc().stream().map(CampusResponse::from).toList();
    }
    @Transactional public CampusResponse create(CampusRequest request) {
        String name = clean(request.name()), city = clean(request.city());
        if (campuses.existsByNameIgnoreCaseAndCityIgnoreCase(name, city)) conflict("Ce campus existe déjà dans cette ville");
        return CampusResponse.from(campuses.save(new Campus(name, city, clean(request.address()))));
    }
    @Transactional public CampusResponse update(Long id, CampusRequest request) {
        Campus campus = find(id);
        String name = clean(request.name()), city = clean(request.city());
        if (campuses.existsByNameIgnoreCaseAndCityIgnoreCaseAndIdNot(name, city, id)) conflict("Un campus portant ce nom existe déjà dans cette ville");
        campus.update(name, city, clean(request.address()));
        return CampusResponse.from(campus);
    }
    @Transactional public CampusResponse setActive(Long id, boolean active) {
        Campus campus = find(id); campus.setActive(active); return CampusResponse.from(campus);
    }
    private Campus find(Long id) { return campuses.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Campus introuvable")); }
    private String clean(String value) { return value.trim().replaceAll("\\s+", " "); }
    private void conflict(String message) { throw new ResponseStatusException(HttpStatus.CONFLICT, message); }
}
