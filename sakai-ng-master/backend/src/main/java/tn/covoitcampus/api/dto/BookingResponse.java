package tn.covoitcampus.api.dto;
import java.time.Instant;
import tn.covoitcampus.api.model.*;
public record BookingResponse(Long id,Long rideId,String departure,String destination,Long driverId,Long passengerId,String passengerName,int seats,BookingStatus status,Instant createdAt){
 public static BookingResponse from(Booking b){return new BookingResponse(b.getId(),b.getRide().getId(),b.getRide().getDeparture(),b.getRide().getDestination(),b.getRide().getDriver().getId(),b.getPassenger().getId(),b.getPassenger().getFullName(),b.getSeats(),b.getStatus(),b.getCreatedAt());}
}