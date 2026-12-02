export type UserRole = 'PASSAGER' | 'CONDUCTEUR' | 'ADMINISTRATEUR';

export interface ManagedUser {
    id: number;
    fullName: string;
    email: string;
    phone: string | null;
    institution: string;
    role: UserRole;
    createdAt: string;
}

export interface CreateManagedUser {
    fullName: string;
    email: string;
    password: string;
    phone: string | null;
    institution: string;
    role: Exclude<UserRole, 'ADMINISTRATEUR'>;
}
