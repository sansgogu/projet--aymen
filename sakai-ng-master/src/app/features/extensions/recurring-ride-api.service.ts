import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateRecurringRidePlan, RecurringRidePlan } from './recurring-ride.model';

@Injectable({ providedIn: 'root' })
export class RecurringRideApiService {
    private readonly endpoint = '/api/recurring-rides';
    constructor(private readonly http: HttpClient) {}
    list(): Observable<RecurringRidePlan[]> { return this.http.get<RecurringRidePlan[]>(this.endpoint); }
    create(plan: CreateRecurringRidePlan): Observable<RecurringRidePlan> { return this.http.post<RecurringRidePlan>(this.endpoint, plan); }
    setActive(id: number, active: boolean): Observable<RecurringRidePlan> {
        return this.http.patch<RecurringRidePlan>(`${this.endpoint}/${id}/active?active=${active}`, {});
    }
}
