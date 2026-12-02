package tn.covoitcampus.api.dto;
import jakarta.validation.constraints.NotNull;
import tn.covoitcampus.api.model.BookingStatus;
public record UpdateBookingStatusRequest(@NotNull BookingStatus status) {}