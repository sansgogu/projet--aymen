import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminStatistics, DriverStatistics } from './statistics.model';

@Injectable({ providedIn: 'root' })
export class StatisticsApiService {
    private readonly http = inject(HttpClient);
    driver(): Observable<DriverStatistics> { return this.http.get<DriverStatistics>('/api/statistics/me'); }
    admin(): Observable<AdminStatistics> { return this.http.get<AdminStatistics>('/api/statistics/global'); }
}
