package tn.covoitcampus.api.controller;

import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.covoitcampus.api.dto.NotificationResponse;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final NotificationService notifications;

    public NotificationController(NotificationService notifications) {
        this.notifications = notifications;
    }

    @GetMapping
    public List<NotificationResponse> list(@AuthenticationPrincipal AuthPrincipal actor) {
        return notifications.listFor(actor.id());
    }

    @GetMapping("/unread-count")
    public long unreadCount(@AuthenticationPrincipal AuthPrincipal actor) {
        return notifications.unreadCount(actor.id());
    }

    @PatchMapping("/{id}/read")
    public NotificationResponse markRead(@PathVariable Long id, @AuthenticationPrincipal AuthPrincipal actor) {
        return notifications.markRead(id, actor.id());
    }
}
