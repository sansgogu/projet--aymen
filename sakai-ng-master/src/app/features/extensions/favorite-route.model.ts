export interface FavoriteRoute {
    id: number;
    departure: string;
    destination: string;
    createdAt: string;
}

export interface FavoriteRouteInput {
    departure: string;
    destination: string;
}
