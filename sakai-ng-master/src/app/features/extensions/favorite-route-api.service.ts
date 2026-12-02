import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { FavoriteRoute, FavoriteRouteInput } from './favorite-route.model';

@Injectable({ providedIn: 'root' })
export class FavoriteRouteApiService {
    private readonly http = inject(HttpClient);
    private readonly endpoint = '/api/favorites';

    list(): Observable<FavoriteRoute[]> { return this.http.get<FavoriteRoute[]>(this.endpoint); }
    create(route: FavoriteRouteInput): Observable<FavoriteRoute> { return this.http.post<FavoriteRoute>(this.endpoint, route); }
    delete(id: number): Observable<void> { return this.http.delete<void>(`${this.endpoint}/${id}`); }
}
