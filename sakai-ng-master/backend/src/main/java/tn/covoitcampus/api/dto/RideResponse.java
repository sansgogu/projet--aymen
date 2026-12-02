package tn.covoitcampus.api.dto;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import tn.covoitcampus.api.model.*;
public record RideResponse(Long id,Long driverId,String driverName,String departure,String destination,LocalDateTime departureAt,int totalSeats,int availableSeats,BigDecimal pricePerSeat,String notes,RideStatus status,boolean recurring,Long vehicleId,String vehicleDescription){
 public static RideResponse from(Ride r){Vehicle v=r.getVehicle();return new RideResponse(r.getId(),r.getDriver().getId(),r.getDriver().getFullName(),r.getDeparture(),r.getDestination(),r.getDepartureAt(),r.getTotalSeats(),r.getAvailableSeats(),r.getPricePerSeat(),r.getNotes(),r.getStatus(),r.isRecurring(),v==null?null:v.getId(),v==null?null:v.getBrand()+" "+v.getModel()+" · "+v.getRegistrationNumber());}
}
