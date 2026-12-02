export type ExpenseCategory = 'FUEL' | 'TOLL' | 'PARKING' | 'OTHER';

export interface RideExpense {
    id: number;
    category: ExpenseCategory;
    description: string;
    amount: number;
    createdAt: string;
}

export interface RideCostSummary {
    rideId: number;
    departure: string;
    destination: string;
    departureAt: string;
    driverName: string;
    totalExpenses: number;
    participantCount: number;
    yourSeats: number;
    yourShare: number;
    expenses: RideExpense[];
}

export interface AddRideExpense {
    category: ExpenseCategory;
    description: string;
    amount: number;
}
