package tn.covoitcampus.api.service;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.covoitcampus.api.dto.NotificationResponse;
import tn.covoitcampus.api.model.AppNotification;
import tn.covoitcampus.api.model.AppUser;
import tn.covoitcampus.api.repository.NotificationRepository;

@Service
public class NotificationService {
    private final NotificationRepository notifications;
    private final UserService users;

    public NotificationService(NotificationRepository notifications, UserService users) {
        this.notifications = notifications;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> listFor(Long userId) {
        return notifications.findByRecipientIdOrderByCreatedAtDesc(userId).stream().map(NotificationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount(Long userId) {
        return notifications.countByRecipientIdAndReadAtIsNull(userId);
    }

    @Transactional
    public void create(Long recipientId, String title, String message, Long bookingId) {
        AppUser recipient = users.requireUser(recipientId);
        notifications.save(new AppNotification(recipient, title, message, bookingId));
    }

    @Transactional
    public NotificationResponse markRead(Long notificationId, Long userId) {
        AppNotification notification = notifications.findByIdAndRecipientId(notificationId, userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification introuvable"));
        notification.markRead();
        return NotificationResponse.from(notification);
    }
}
