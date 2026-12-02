package tn.covoitcampus.api.dto;

import java.time.Instant;
import tn.covoitcampus.api.model.AppNotification;

public record NotificationResponse(Long id, String title, String message, Long bookingId, Instant createdAt, Instant readAt) {
    public static NotificationResponse from(AppNotification notification) {
        return new NotificationResponse(notification.getId(), notification.getTitle(), notification.getMessage(), notification.getBookingId(), notification.getCreatedAt(), notification.getReadAt());
    }
}
