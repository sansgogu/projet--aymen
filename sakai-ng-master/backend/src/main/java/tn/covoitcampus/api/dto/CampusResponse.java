package tn.covoitcampus.api.dto;

import java.time.Instant;
import tn.covoitcampus.api.model.Campus;

public record CampusResponse(Long id, String name, String city, String address, boolean active, Instant createdAt) {
    public static CampusResponse from(Campus campus) {
        return new CampusResponse(campus.getId(), campus.getName(), campus.getCity(), campus.getAddress(), campus.isActive(), campus.getCreatedAt());
    }
}
