export interface ReviewOpportunity {
    bookingId: number;
    rideId: number;
    departure: string;
    destination: string;
    departureAt: string;
    otherUserName: string;
}

export interface TripReview {
    id: number;
    bookingId: number;
    rideId: number;
    reviewerName: string;
    revieweeName: string;
    score: number;
    comment: string | null;
    createdAt: string;
}
