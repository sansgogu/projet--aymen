package tn.covoitcampus.api.controller;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tn.covoitcampus.api.dto.ChatMessageResponse;
import tn.covoitcampus.api.dto.ConversationResponse;
import tn.covoitcampus.api.dto.SendMessageRequest;
import tn.covoitcampus.api.security.AuthPrincipal;
import tn.covoitcampus.api.service.ChatService;

@RestController
@RequestMapping("/api/messages")
public class ChatController {
    private final ChatService chat;

    public ChatController(ChatService chat) { this.chat = chat; }

    @GetMapping("/conversations")
    public List<ConversationResponse> conversations(@AuthenticationPrincipal AuthPrincipal actor) {
        return chat.conversations(actor.id());
    }

    @GetMapping("/{bookingId}")
    public List<ChatMessageResponse> messages(@PathVariable Long bookingId, @AuthenticationPrincipal AuthPrincipal actor) {
        return chat.messages(bookingId, actor.id());
    }

    @PostMapping("/{bookingId}")
    public ChatMessageResponse send(@PathVariable Long bookingId, @AuthenticationPrincipal AuthPrincipal actor,
                                    @Valid @RequestBody SendMessageRequest request) {
        return chat.send(bookingId, actor.id(), request);
    }
}
