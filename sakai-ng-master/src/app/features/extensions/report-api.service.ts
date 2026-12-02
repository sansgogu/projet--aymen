import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateReport, Report, ReportStatus } from './report.model';

@Injectable({ providedIn: 'root' })
export class ReportApiService {
    private readonly endpoint = '/api/reports';
    constructor(private readonly http: HttpClient) {}
    mine(): Observable<Report[]> { return this.http.get<Report[]>(this.endpoint); }
    create(report: CreateReport): Observable<Report> { return this.http.post<Report>(this.endpoint, report); }
    all(): Observable<Report[]> { return this.http.get<Report[]>(`${this.endpoint}/admin`); }
    update(id: number, status: ReportStatus, adminNote: string): Observable<Report> {
        return this.http.patch<Report>(`${this.endpoint}/${id}/status`, { status, adminNote: adminNote.trim() || null });
    }
}
