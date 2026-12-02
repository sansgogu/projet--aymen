import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateRide, Ride, RideSearch } from './ride.model';

@Injectable({ providedIn: 'root' })
export class RideApiService {
    private readonly endpoint = '/api/rides';

    constructor(private readonly http: HttpClient) {}

    search(filters: RideSearch = {}): Observable<Ride[]> {
        let params = new HttpParams();
        if (filters.departure?.trim()) params = params.set('departure', filters.departure.trim());
        if (filters.destination?.trim()) params = params.set('destination', filters.destination.trim());
        if (filters.date) params = params.set('date', filters.date);
        return this.http.get<Ride[]>(this.endpoint, { params });
    }

    mine(): Observable<Ride[]> {
        return this.http.get<Ride[]>(`${this.endpoint}/mine`);
    }

    publish(ride: CreateRide): Observable<Ride> {
        return this.http.post<Ride>(this.endpoint, ride);
    }

    update(id: number, ride: CreateRide): Observable<Ride> {
        return this.http.put<Ride>(`${this.endpoint}/${id}`, ride);
    }

    cancel(id: number): Observable<void> {
        return this.http.delete<void>(`${this.endpoint}/${id}`);
    }

    complete(id: number): Observable<Ride> {
        return this.http.patch<Ride>(`${this.endpoint}/${id}/complete`, {});
    }

    reportDelay(id: number, delayMinutes: number, message: string): Observable<Ride> {
        return this.http.patch<Ride>(`${this.endpoint}/${id}/delay`, { delayMinutes, message: message.trim() || null });
    }
}
