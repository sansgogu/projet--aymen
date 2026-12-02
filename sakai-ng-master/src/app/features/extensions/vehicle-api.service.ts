import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Vehicle, VehicleInput } from './vehicle.model';

@Injectable({ providedIn: 'root' })
export class VehicleApiService {
    private readonly http = inject(HttpClient);
    private readonly endpoint = '/api/vehicles';

    list(): Observable<Vehicle[]> { return this.http.get<Vehicle[]>(this.endpoint); }
    create(vehicle: VehicleInput): Observable<Vehicle> { return this.http.post<Vehicle>(this.endpoint, vehicle); }
    update(id: number, vehicle: VehicleInput): Observable<Vehicle> { return this.http.put<Vehicle>(`${this.endpoint}/${id}`, vehicle); }
    delete(id: number): Observable<void> { return this.http.delete<void>(`${this.endpoint}/${id}`); }
}
