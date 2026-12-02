import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Campus, CampusInput } from './campus.model';

@Injectable({ providedIn: 'root' })
export class CampusApiService {
    private readonly endpoint = '/api/campuses';
    constructor(private readonly http: HttpClient) {}
    all(): Observable<Campus[]> { return this.http.get<Campus[]>(`${this.endpoint}/admin`); }
    create(campus: CampusInput): Observable<Campus> { return this.http.post<Campus>(this.endpoint, campus); }
    update(id: number, campus: CampusInput): Observable<Campus> { return this.http.put<Campus>(`${this.endpoint}/${id}`, campus); }
    setActive(id: number, active: boolean): Observable<Campus> { return this.http.patch<Campus>(`${this.endpoint}/${id}/active?active=${active}`, {}); }
}
