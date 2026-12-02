package tn.covoitcampus.api.dto;

import java.time.Instant;
import tn.covoitcampus.api.model.ChatMessage;

public record ChatMessageResponse(Long id, Long senderId, String senderName, String content, Instant createdAt) {
    public static ChatMessageResponse from(ChatMessage message) {
        return new ChatMessageResponse(message.getId(), message.getSender().getId(), message.getSender().getFullName(), message.getContent(), message.getCreatedAt());
    }
}
