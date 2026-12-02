package tn.covoitcampus.api.service;

import java.util.ArrayList;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tn.covoitcampus.api.dto.ChatMessageResponse;
import tn.covoitcampus.api.dto.ConversationResponse;
import tn.covoitcampus.api.dto.SendMessageRequest;
import tn.covoitcampus.api.model.AppUser;
import tn.covoitcampus.api.model.Booking;
import tn.covoitcampus.api.model.BookingStatus;
import tn.covoitcampus.api.model.ChatMessage;
import tn.covoitcampus.api.repository.BookingRepository;
import tn.covoitcampus.api.repository.ChatMessageRepository;

@Service
public class ChatService {
    private final BookingRepository bookings;
    private final ChatMessageRepository messages;
    private final UserService users;

    public ChatService(BookingRepository bookings, ChatMessageRepository messages, UserService users) {
        this.bookings = bookings;
        this.messages = messages;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> conversations(Long userId) {
        users.requireUser(userId);
        List<Booking> accepted = new ArrayList<>(bookings.findByPassengerIdAndStatusOrderByCreatedAtDesc(userId, BookingStatus.ACCEPTED));
        accepted.addAll(bookings.findByRideDriverIdAndStatusOrderByCreatedAtDesc(userId, BookingStatus.ACCEPTED));
        return accepted.stream().map(booking -> {
            AppUser other = booking.getPassenger().getId().equals(userId) ? booking.getRide().getDriver() : booking.getPassenger();
            return new ConversationResponse(booking.getId(), booking.getRide().getId(), booking.getRide().getDeparture(),
                booking.getRide().getDestination(), booking.getRide().getDepartureAt(), other.getId(), other.getFullName());
        }).toList();
    }

    @Transactional(readOnly = true)
    public List<ChatMessageResponse> messages(Long bookingId, Long userId) {
        requireAcceptedParticipant(bookingId, userId);
        return messages.findByBookingIdOrderByCreatedAtAsc(bookingId).stream().map(ChatMessageResponse::from).toList();
    }

    @Transactional
    public ChatMessageResponse send(Long bookingId, Long userId, SendMessageRequest request) {
        Booking booking = requireAcceptedParticipant(bookingId, userId);
        AppUser sender = users.requireUser(userId);
        ChatMessage message = messages.save(new ChatMessage(booking, sender, request.content().trim()));
        return ChatMessageResponse.from(message);
    }

    private Booking requireAcceptedParticipant(Long bookingId, Long userId) {
        Booking booking = bookings.findById(bookingId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Réservation introuvable"));
        boolean participant = booking.getPassenger().getId().equals(userId) || booking.getRide().getDriver().getId().equals(userId);
        if (!participant) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette conversation ne vous est pas destinée");
        if (booking.getStatus() != BookingStatus.ACCEPTED) throw new ResponseStatusException(HttpStatus.CONFLICT, "La messagerie est disponible après confirmation de la réservation");
        return booking;
    }
}
