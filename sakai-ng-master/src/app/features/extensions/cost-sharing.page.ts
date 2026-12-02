import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { AuthSessionService } from '@/app/core/auth/auth-session.service';
import { BookingApiService } from '@/app/features/bookings/booking-api.service';
import { Booking } from '@/app/features/bookings/booking.model';
import { RideApiService } from '@/app/features/rides/ride-api.service';
import { Ride } from '@/app/features/rides/ride.model';
import { CostSharingApiService } from './cost-sharing-api.service';
import { ExpenseCategory, RideCostSummary } from './cost-sharing.model';

interface RideChoice { id: number; departure: string; destination: string; }

@Component({
    selector: 'app-cost-sharing-page', standalone: true,
    imports: [CommonModule, DatePipe, DecimalPipe, FormsModule, ButtonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Partage des frais</h1>
            <p class="mb-0 mt-2 text-muted-color">Consulte le coût estimé par participant à partir des dépenses du trajet. Aucun paiement n’est effectué dans l’application.</p>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (successMessage) { <p class="mt-3 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ successMessage }}</p> }
            @if (loadingChoices) { <p class="mt-6 text-muted-color">Chargement des trajets…</p> }
            @else if (rideChoices.length === 0) { <div class="mt-6 rounded-border border border-surface p-6 text-center text-muted-color">{{ auth.role() === 'CONDUCTEUR' ? 'Tu n’as pas encore publié de trajet.' : 'Aucune réservation acceptée à consulter.' }}</div> }
            @else {
                <label class="mt-6 block md:max-w-xl">Trajet
                    <select class="mt-2 w-full rounded-border border border-surface p-3" name="rideId" [(ngModel)]="selectedRideId" (ngModelChange)="selectRide($event)">
                        @for (ride of rideChoices; track ride.id) { <option [ngValue]="ride.id">{{ ride.departure }} → {{ ride.destination }} · #{{ ride.id }}</option> }
                    </select>
                </label>
            }
            @if (summary; as current) {
                <div class="mt-6 grid grid-cols-12 gap-4">
                    <article class="col-span-12 rounded-border border border-surface p-5 sm:col-span-4"><span class="text-muted-color">Dépenses enregistrées</span><p class="mb-0 mt-3 text-2xl font-semibold">{{ current.totalExpenses | number:'1.2-2' }} TND</p></article>
                    <article class="col-span-12 rounded-border border border-surface p-5 sm:col-span-4"><span class="text-muted-color">Places participantes</span><p class="mb-0 mt-3 text-2xl font-semibold">{{ current.participantCount }}</p></article>
                    <article class="col-span-12 rounded-border border border-primary p-5 sm:col-span-4"><span class="text-muted-color">Ta part estimée · {{ current.yourSeats }} place(s)</span><p class="mb-0 mt-3 text-2xl font-semibold text-primary">{{ current.yourShare | number:'1.2-2' }} TND</p></article>
                </div>
                @if (auth.role() === 'CONDUCTEUR') {
                    <form (ngSubmit)="addExpense()" #expenseForm="ngForm" class="mt-6 grid grid-cols-12 items-end gap-4 rounded-border border border-surface p-5">
                        <h2 class="col-span-12 m-0 text-xl font-semibold">Ajouter une dépense</h2>
                        <label class="col-span-12 md:col-span-3">Catégorie
                            <select class="mt-2 w-full rounded-border border border-surface p-3" name="category" [(ngModel)]="draft.category" required><option value="FUEL">Carburant</option><option value="TOLL">Péage</option><option value="PARKING">Parking</option><option value="OTHER">Autre</option></select>
                        </label>
                        <label class="col-span-12 md:col-span-5">Description
                            <input class="mt-2 w-full rounded-border border border-surface p-3" name="description" [(ngModel)]="draft.description" required maxlength="120" placeholder="Ex. essence du trajet" />
                        </label>
                        <label class="col-span-12 md:col-span-2">Montant (TND)
                            <input class="mt-2 w-full rounded-border border border-surface p-3" type="number" name="amount" [(ngModel)]="draft.amount" required min="0.01" step="0.01" />
                        </label>
                        <div class="col-span-12 md:col-span-2"><p-button type="submit" label="Ajouter" icon="pi pi-plus" [loading]="saving" [disabled]="expenseForm.invalid || saving" styleClass="w-full" /></div>
                    </form>
                }
                <h2 class="mb-4 mt-8 text-xl font-semibold">Détail des dépenses</h2>
                @if (current.expenses.length === 0) { <div class="rounded-border border border-surface p-6 text-center text-muted-color">Aucune dépense déclarée pour ce trajet.</div> }
                @else {
                    <div class="grid grid-cols-12 gap-3">
                        @for (expense of current.expenses; track expense.id) {
                            <article class="col-span-12 flex flex-wrap items-center justify-between gap-3 rounded-border border border-surface p-4">
                                <div><strong>{{ categoryLabel(expense.category) }}</strong><span class="ml-2 text-muted-color">{{ expense.description }}</span><small class="mt-1 block text-muted-color">{{ expense.createdAt | date:'medium' }}</small></div>
                                <strong>{{ expense.amount | number:'1.2-2' }} TND</strong>
                            </article>
                        }
                    </div>
                }
            }
        </section>
    `
})
export class CostSharingPage implements OnInit {
    readonly auth = inject(AuthSessionService);
    private readonly ridesApi = inject(RideApiService);
    private readonly bookingsApi = inject(BookingApiService);
    private readonly api = inject(CostSharingApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    rideChoices: RideChoice[] = [];
    selectedRideId: number | null = null;
    summary: RideCostSummary | null = null;
    loadingChoices = false;
    saving = false;
    errorMessage = '';
    successMessage = '';
    draft: { category: ExpenseCategory; description: string; amount: number | null } = { category: 'FUEL', description: '', amount: null };

    ngOnInit(): void { this.loadChoices(); }
    selectRide(id: number | null): void { this.selectedRideId = id; if (id) this.loadSummary(id); }
    categoryLabel(category: ExpenseCategory): string { return { FUEL: 'Carburant', TOLL: 'Péage', PARKING: 'Parking', OTHER: 'Autre' }[category]; }

    addExpense(): void {
        if (!this.selectedRideId || this.saving || this.draft.amount === null) return;
        this.saving = true; this.errorMessage = ''; this.successMessage = '';
        this.api.add(this.selectedRideId, { category: this.draft.category, description: this.draft.description.trim(), amount: Number(this.draft.amount) }).subscribe({
            next: (summary) => { this.summary = summary; this.draft = { category: 'FUEL', description: '', amount: null }; this.saving = false; this.successMessage = 'Dépense ajoutée et partage recalculé.'; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible d’ajouter cette dépense.'; this.saving = false; this.changeDetector.markForCheck(); }
        });
    }

    private loadChoices(): void {
        const userId = this.auth.user()?.id;
        if (!userId) return;
        this.loadingChoices = true;
        if (this.auth.role() === 'CONDUCTEUR') {
            this.ridesApi.mine().subscribe({
                next: (rides) => this.setChoices(rides.map((ride: Ride) => ({ id: ride.id, departure: ride.departure, destination: ride.destination }))),
                error: (error) => this.failChoices(error)
            });
        } else {
            this.bookingsApi.forPassenger(userId).subscribe({
                next: (bookings) => this.setChoices(bookings.filter((booking: Booking) => booking.status === 'ACCEPTED').map((booking) => ({ id: booking.rideId, departure: booking.departure, destination: booking.destination }))),
                error: (error) => this.failChoices(error)
            });
        }
    }
    private setChoices(choices: RideChoice[]): void {
        this.rideChoices = choices.filter((item, index, all) => all.findIndex((other) => other.id === item.id) === index);
        this.loadingChoices = false;
        if (this.rideChoices.length) { this.selectedRideId = this.rideChoices[0].id; this.loadSummary(this.selectedRideId); }
        this.changeDetector.markForCheck();
    }
    private loadSummary(id: number): void {
        this.errorMessage = '';
        this.api.summary(id).subscribe({
            next: (summary) => { this.summary = summary; this.changeDetector.markForCheck(); },
            error: (error) => { this.summary = null; this.errorMessage = error?.error?.detail ?? 'Impossible de charger le partage des frais.'; this.changeDetector.markForCheck(); }
        });
    }
    private failChoices(error: any): void { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les trajets.'; this.loadingChoices = false; this.changeDetector.markForCheck(); }
}
