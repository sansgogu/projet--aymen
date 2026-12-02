export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';

export interface Booking {
    id: number;
    rideId: number;
    departure: string;
    destination: string;
    driverId: number;
    passengerId: number;
    passengerName: string;
    seats: number;
    status: BookingStatus;
    createdAt: string;
}
