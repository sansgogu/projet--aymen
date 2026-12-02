export interface RecurringRidePlan {
    id: number;
    departure: string;
    destination: string;
    daysOfWeek: string[];
    startDate: string;
    endDate: string;
    departureTime: string;
    totalSeats: number;
    pricePerSeat: number | null;
    notes: string | null;
    active: boolean;
    generatedRides: number;
}

export interface CreateRecurringRidePlan {
    departure: string;
    destination: string;
    daysOfWeek: string[];
    startDate: string;
    endDate: string;
    departureTime: string;
    totalSeats: number;
    pricePerSeat: number | null;
    notes: string | null;
    vehicleId: number | null;
}
