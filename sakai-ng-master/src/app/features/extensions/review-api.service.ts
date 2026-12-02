import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ReviewOpportunity, TripReview } from './review.model';

@Injectable({ providedIn: 'root' })
export class ReviewApiService {
    private readonly http = inject(HttpClient);
    opportunities(): Observable<ReviewOpportunity[]> { return this.http.get<ReviewOpportunity[]>('/api/reviews/opportunities'); }
    received(): Observable<TripReview[]> { return this.http.get<TripReview[]>('/api/reviews/received'); }
    create(bookingId: number, score: number, comment: string): Observable<TripReview> {
        return this.http.post<TripReview>('/api/reviews', { bookingId, score, comment });
    }
}
