import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { AuthSessionService } from '@/app/core/auth/auth-session.service';
import { ReviewApiService } from './review-api.service';
import { ReviewOpportunity, TripReview } from './review.model';

@Component({
    selector: 'app-reviews-page',
    standalone: true,
    imports: [CommonModule, DatePipe, FormsModule, ButtonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Évaluations</h1>
            <p class="mb-0 mt-2 text-muted-color">Évalue les personnes avec qui tu as partagé un trajet terminé.</p>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (successMessage) { <p class="mt-3 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ successMessage }}</p> }
            <h2 class="mb-4 mt-7 text-xl font-semibold">À évaluer</h2>
            @if (loading) { <p class="text-muted-color">Chargement…</p> }
            @else if (opportunities.length === 0) { <div class="rounded-border border border-surface p-6 text-muted-color">Aucun trajet terminé à évaluer pour le moment.</div> }
            @else {
                <div class="grid grid-cols-12 gap-4">
                    @for (item of opportunities; track item.bookingId) {
                        <article class="col-span-12 rounded-border border border-surface p-5 lg:col-span-6">
                            <h3 class="m-0 text-lg font-semibold">{{ item.otherUserName }}</h3>
                            <p class="mb-4 mt-2 text-muted-color">{{ item.departure }} → {{ item.destination }} · {{ item.departureAt | date:'medium' }}</p>
                            <label class="block">Note
                                <select class="mt-2 w-full rounded-border border border-surface p-3" [name]="'score-' + item.bookingId" [(ngModel)]="scores[item.bookingId]">
                                    <option [ngValue]="5">★★★★★ — Excellent</option>
                                    <option [ngValue]="4">★★★★☆ — Très bien</option>
                                    <option [ngValue]="3">★★★☆☆ — Bien</option>
                                    <option [ngValue]="2">★★☆☆☆ — Moyen</option>
                                    <option [ngValue]="1">★☆☆☆☆ — À améliorer</option>
                                </select>
                            </label>
                            <label class="mt-3 block">Commentaire (facultatif)
                                <textarea class="mt-2 w-full rounded-border border border-surface p-3" [name]="'comment-' + item.bookingId" [(ngModel)]="comments[item.bookingId]" maxlength="1000" rows="2" placeholder="Décris brièvement ton expérience…"></textarea>
                            </label>
                            <p-button class="mt-4 inline-block" label="Envoyer l’évaluation" icon="pi pi-star" [loading]="submittingId === item.bookingId" [disabled]="submittingId !== null" (onClick)="submit(item)" />
                        </article>
                    }
                </div>
            }

            <h2 class="mb-4 mt-8 text-xl font-semibold">Avis reçus</h2>
            @if (!loading && received.length === 0) { <div class="rounded-border border border-surface p-6 text-muted-color">Tu n’as pas encore reçu d’avis.</div> }
            @else {
                <div class="grid grid-cols-12 gap-3">
                    @for (review of received; track review.id) {
                        <article class="col-span-12 rounded-border border border-surface p-4 md:col-span-6">
                            <div class="flex items-center justify-between gap-3"><strong>{{ review.reviewerName }}</strong><span class="text-amber-500">{{ '★'.repeat(review.score) }}{{ '☆'.repeat(5 - review.score) }}</span></div>
                            @if (review.comment) { <p class="mb-1 mt-3">{{ review.comment }}</p> }
                            <small class="text-muted-color">{{ review.createdAt | date:'medium' }}</small>
                        </article>
                    }
                </div>
            }
        </section>
    `
})
export class ReviewsPage implements OnInit {
    private readonly api = inject(ReviewApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    readonly auth = inject(AuthSessionService);
    opportunities: ReviewOpportunity[] = [];
    received: TripReview[] = [];
    scores: Record<number, number> = {};
    comments: Record<number, string> = {};
    submittingId: number | null = null;
    loading = false;
    errorMessage = '';
    successMessage = '';

    ngOnInit(): void { this.refresh(); }

    refresh(): void {
        this.loading = true;
        this.api.opportunities().subscribe({
            next: (items) => { this.opportunities = items; for (const item of items) this.scores[item.bookingId] ??= 5; this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les trajets à évaluer.'; this.loading = false; this.changeDetector.markForCheck(); }
        });
        this.api.received().subscribe({
            next: (items) => { this.received = items; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les avis reçus.'; this.changeDetector.markForCheck(); }
        });
    }

    submit(item: ReviewOpportunity): void {
        this.submittingId = item.bookingId;
        this.errorMessage = '';
        this.successMessage = '';
        this.api.create(item.bookingId, this.scores[item.bookingId] ?? 5, this.comments[item.bookingId] ?? '').subscribe({
            next: () => { this.submittingId = null; this.successMessage = 'Évaluation envoyée.'; this.refresh(); this.changeDetector.markForCheck(); },
            error: (error) => { this.submittingId = null; this.errorMessage = error?.error?.detail ?? 'Impossible d’envoyer cette évaluation.'; this.changeDetector.markForCheck(); }
        });
    }
}
