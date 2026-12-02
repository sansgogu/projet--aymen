export interface Campus {
    id: number;
    name: string;
    city: string;
    address: string;
    active: boolean;
    createdAt: string;
}

export interface CampusInput { name: string; city: string; address: string; }
