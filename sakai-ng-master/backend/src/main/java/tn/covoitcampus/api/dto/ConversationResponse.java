package tn.covoitcampus.api.dto;

import java.time.LocalDateTime;

public record ConversationResponse(Long bookingId, Long rideId, String departure, String destination,
                                   LocalDateTime departureAt, Long otherUserId, String otherUserName) {}
