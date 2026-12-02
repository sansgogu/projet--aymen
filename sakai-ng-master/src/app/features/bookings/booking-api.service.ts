import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Booking, BookingStatus } from './booking.model';

@Injectable({ providedIn: 'root' })
export class BookingApiService {
    private readonly endpoint = '/api/bookings';

    constructor(private readonly http: HttpClient) {}

    forPassenger(userId: number): Observable<Booking[]> {
        return this.http.get<Booking[]>(`${this.endpoint}/passenger/${userId}`);
    }

    forDriver(userId: number): Observable<Booking[]> {
        return this.http.get<Booking[]>(`${this.endpoint}/driver/${userId}`);
    }

    request(rideId: number, seats: number): Observable<Booking> {
        return this.http.post<Booking>(`/api/rides/${rideId}/bookings`, { seats });
    }

    updateStatus(bookingId: number, status: BookingStatus): Observable<Booking> {
        return this.http.patch<Booking>(`${this.endpoint}/${bookingId}/status`, { status });
    }
}
