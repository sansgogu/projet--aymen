package tn.covoitcampus.api.dto;

public record DriverStatisticsResponse(long totalRides, long activeRides, long completedRides,
                                       long acceptedBookings, long seatsShared, long receivedReviews,
                                       Double averageRating) {}
