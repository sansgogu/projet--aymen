import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AddRideExpense, RideCostSummary } from './cost-sharing.model';

@Injectable({ providedIn: 'root' })
export class CostSharingApiService {
    private readonly endpoint = '/api/cost-sharing/rides';
    constructor(private readonly http: HttpClient) {}
    summary(rideId: number): Observable<RideCostSummary> { return this.http.get<RideCostSummary>(`${this.endpoint}/${rideId}`); }
    add(rideId: number, expense: AddRideExpense): Observable<RideCostSummary> {
        return this.http.post<RideCostSummary>(`${this.endpoint}/${rideId}/expenses`, expense);
    }
}
