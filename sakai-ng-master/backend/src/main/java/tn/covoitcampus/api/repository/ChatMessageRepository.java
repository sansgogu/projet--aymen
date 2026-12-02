package tn.covoitcampus.api.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import tn.covoitcampus.api.model.ChatMessage;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByBookingIdOrderByCreatedAtAsc(Long bookingId);
}
