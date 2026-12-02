export interface DriverStatistics {
    totalRides: number;
    activeRides: number;
    completedRides: number;
    acceptedBookings: number;
    seatsShared: number;
    receivedReviews: number;
    averageRating: number | null;
}

export interface AdminStatistics {
    totalUsers: number;
    passengers: number;
    drivers: number;
    totalRides: number;
    activeRides: number;
    completedRides: number;
    totalBookings: number;
    acceptedBookings: number;
    totalReviews: number;
}
