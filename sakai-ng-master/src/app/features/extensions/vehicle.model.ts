export interface Vehicle {
    id: number;
    registrationNumber: string;
    brand: string;
    model: string;
    passengerSeats: number;
    color: string | null;
}

export type VehicleInput = Omit<Vehicle, 'id'>;
