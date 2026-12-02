import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ChatMessage, Conversation } from './chat.model';

@Injectable({ providedIn: 'root' })
export class ChatApiService {
    private readonly http = inject(HttpClient);

    conversations(): Observable<Conversation[]> {
        return this.http.get<Conversation[]>('/api/messages/conversations');
    }

    messages(bookingId: number): Observable<ChatMessage[]> {
        return this.http.get<ChatMessage[]>(`/api/messages/${bookingId}`);
    }

    send(bookingId: number, content: string): Observable<ChatMessage> {
        return this.http.post<ChatMessage>(`/api/messages/${bookingId}`, { content });
    }
}
