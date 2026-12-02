export type RideStatus = 'PUBLISHED' | 'FULL' | 'CANCELLED' | 'COMPLETED';

export interface Ride {
    id: number;
    driverId: number;
    driverName: string;
    departure: string;
    destination: string;
    departureAt: string;
    totalSeats: number;
    availableSeats: number;
    pricePerSeat: number | null;
    notes: string | null;
    status: RideStatus;
    recurring: boolean;
    vehicleId: number | null;
    vehicleDescription: string | null;
}

export interface RideSearch {
    departure?: string;
    destination?: string;
    date?: string;
}

export interface CreateRide {
    departure: string;
    destination: string;
    departureAt: string;
    totalSeats: number;
    pricePerSeat: number | null;
    notes: string | null;
    recurring: boolean;
    vehicleId: number | null;
}
