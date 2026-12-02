package tn.covoitcampus.api.dto;

import java.time.LocalDateTime;

public record ReviewOpportunityResponse(Long bookingId, Long rideId, String departure, String destination,
                                        LocalDateTime departureAt, String otherUserName) {}
