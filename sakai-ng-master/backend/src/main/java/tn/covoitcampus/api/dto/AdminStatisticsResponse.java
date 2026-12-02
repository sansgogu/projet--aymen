package tn.covoitcampus.api.dto;

public record AdminStatisticsResponse(long totalUsers, long passengers, long drivers, long totalRides,
                                      long activeRides, long completedRides, long totalBookings,
                                      long acceptedBookings, long totalReviews) {}
