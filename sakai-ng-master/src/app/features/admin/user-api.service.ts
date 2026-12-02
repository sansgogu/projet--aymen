import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateManagedUser, ManagedUser, UserRole } from './user.model';

@Injectable({ providedIn: 'root' })
export class UserApiService {
    private readonly endpoint = '/api/users';
    constructor(private readonly http: HttpClient) {}
    all(): Observable<ManagedUser[]> { return this.http.get<ManagedUser[]>(this.endpoint); }
    create(user: CreateManagedUser): Observable<ManagedUser> { return this.http.post<ManagedUser>(this.endpoint, user); }
    updateRole(id: number, role: UserRole): Observable<ManagedUser> { return this.http.patch<ManagedUser>(`${this.endpoint}/${id}/role`, { role }); }
}
