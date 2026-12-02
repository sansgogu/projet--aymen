export interface Conversation {
    bookingId: number;
    rideId: number;
    departure: string;
    destination: string;
    departureAt: string;
    otherUserId: number;
    otherUserName: string;
}

export interface ChatMessage {
    id: number;
    senderId: number;
    senderName: string;
    content: string;
    createdAt: string;
}
