import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppNotification } from './notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationApiService {
    private readonly http = inject(HttpClient);

    list(): Observable<AppNotification[]> {
        return this.http.get<AppNotification[]>('/api/notifications');
    }

    unreadCount(): Observable<number> {
        return this.http.get<number>('/api/notifications/unread-count');
    }

    markRead(id: number): Observable<AppNotification> {
        return this.http.patch<AppNotification>(`/api/notifications/${id}/read`, {});
    }
}
