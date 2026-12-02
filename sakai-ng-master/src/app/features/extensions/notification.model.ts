export interface AppNotification {
    id: number;
    title: string;
    message: string;
    bookingId: number | null;
    createdAt: string;
    readAt: string | null;
}
