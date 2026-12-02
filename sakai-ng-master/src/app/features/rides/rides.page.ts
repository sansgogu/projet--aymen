import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { AuthSessionService } from '@/app/core/auth/auth-session.service';
import { CreateRide, Ride, RideSearch } from './ride.model';
import { RideApiService } from './ride-api.service';
import { BookingApiService } from '@/app/features/bookings/booking-api.service';
import { RouterLink } from '@angular/router';
import { VehicleApiService } from '@/app/features/extensions/vehicle-api.service';
import { Vehicle } from '@/app/features/extensions/vehicle.model';
import { RecurringRidePlan } from '@/app/features/extensions/recurring-ride.model';
import { RecurringRideApiService } from '@/app/features/extensions/recurring-ride-api.service';

@Component({
    selector: 'app-rides-page',
    standalone: true,
    imports: [CommonModule, DatePipe, FormsModule, ButtonModule, RouterLink],
    template: `
        <section class="card">
            @if (auth.role() === 'CONDUCTEUR') {
                <div>
                    <h1 class="m-0 text-3xl font-semibold">Mes trajets</h1>
                    <p class="mb-0 mt-2 text-muted-color">Publiez un trajet et retrouvez vos annonces à venir.</p>
                </div>

                @if (successMessage) { <p class="mt-5 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ successMessage }}</p> }
                @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }

                <form (ngSubmit)="saveRide()" #rideForm="ngForm" class="mt-6 grid grid-cols-12 gap-4 rounded-border border border-surface p-5">
                    <h2 class="col-span-12 m-0 text-xl font-semibold">{{ editingRideId === null ? 'Publier un trajet' : 'Modifier le trajet' }}</h2>
                    <label class="col-span-12 md:col-span-6">Départ
                        <input class="mt-2 w-full rounded-border border border-surface p-3" name="departure" [(ngModel)]="draft.departure" required maxlength="120" placeholder="Ville ou campus" />
                    </label>
                    <label class="col-span-12 md:col-span-6">Destination
                        <input class="mt-2 w-full rounded-border border border-surface p-3" name="destination" [(ngModel)]="draft.destination" required maxlength="120" placeholder="Ville ou campus" />
                    </label>
                    <label class="col-span-12 md:col-span-6">Date et heure
                        <input class="mt-2 w-full rounded-border border border-surface p-3" name="departureAt" type="datetime-local" [(ngModel)]="draft.departureAt" [min]="minimumDateTime" required />
                    </label>
                    <label class="col-span-12 md:col-span-6">Véhicule (facultatif)
                        <select class="mt-2 w-full rounded-border border border-surface p-3" name="vehicleId" [(ngModel)]="draft.vehicleId">
                            <option [ngValue]="null">Aucun véhicule associé</option>
                            @for (vehicle of vehicles; track vehicle.id) { <option [ngValue]="vehicle.id">{{ vehicle.brand }} {{ vehicle.model }} · {{ vehicle.registrationNumber }} · {{ vehicle.passengerSeats }} place(s)</option> }
                        </select>
                        @if (vehicles.length === 0) { <small class="mt-1 block text-muted-color">Tu peux <a routerLink="/vehicules" class="text-primary">enregistrer un véhicule</a> pour l’associer au trajet.</small> }
                    </label>
                    <label class="col-span-12 md:col-span-3">Places disponibles
                        <input class="mt-2 w-full rounded-border border border-surface p-3" name="totalSeats" type="number" [(ngModel)]="draft.totalSeats" min="1" max="8" required />
                    </label>
                    <label class="col-span-12 md:col-span-3">Prix par place (facultatif)
                        <input class="mt-2 w-full rounded-border border border-surface p-3" name="pricePerSeat" type="number" [(ngModel)]="priceInput" min="0" step="0.01" />
                    </label>
                    <label class="col-span-12">Précisions (facultatif)
                        <textarea class="mt-2 w-full rounded-border border border-surface p-3" name="notes" [(ngModel)]="draft.notes" maxlength="500" rows="2" placeholder="Point de rencontre, bagages…"></textarea>
                    </label>
                    <div class="col-span-12">
                        <p-button type="submit" [label]="editingRideId === null ? 'Publier le trajet' : 'Enregistrer les modifications'" [icon]="editingRideId === null ? 'pi pi-plus' : 'pi pi-check'" [loading]="saving" [disabled]="rideForm.invalid || saving" />
                        @if (editingRideId !== null) { <p-button type="button" label="Annuler la modification" severity="secondary" (onClick)="cancelEditing()" /> }
                    </div>
                </form>

                <div class="mt-8">
                    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <h2 class="m-0 text-xl font-semibold">Mes séries régulières</h2>
                        <a routerLink="/trajets-reguliers" class="text-primary no-underline">Gérer les séries <i class="pi pi-arrow-right ml-1"></i></a>
                    </div>
                    @if (plansLoading) { <p class="text-muted-color">Chargement des séries…</p> }
                    @else if (recurringPlans.length === 0) { <div class="rounded-border border border-surface p-5 text-muted-color">Aucune série régulière. <a routerLink="/trajets-reguliers" class="text-primary">Créer une série</a></div> }
                    @else {
                        <div class="grid grid-cols-12 gap-4">
                            @for (plan of recurringPlans; track plan.id) {
                                <article class="col-span-12 rounded-border border border-surface p-5 md:col-span-6">
                                    <div class="flex flex-wrap items-center justify-between gap-3">
                                        <div class="flex items-center gap-3 text-lg font-semibold">{{ plan.departure }} <i class="pi pi-arrow-right text-primary"></i> {{ plan.destination }}</div>
                                        <span class="rounded-full px-3 py-1 text-sm" [ngClass]="plan.active ? 'bg-green-50 text-green-700' : 'bg-surface-100 text-muted-color'">{{ plan.active ? 'Série active' : 'Série suspendue' }}</span>
                                    </div>
                                    <p class="mb-1 mt-3 text-muted-color">{{ dayNames(plan.daysOfWeek) }} · {{ plan.departureTime }}</p>
                                    <p class="mb-0 text-muted-color">Du {{ plan.startDate | date:'mediumDate' }} au {{ plan.endDate | date:'mediumDate' }}</p>
                                    <p class="mb-0 mt-3 text-primary">{{ plan.generatedRides }} trajet(s) généré(s)</p>
                                </article>
                            }
                        </div>
                    }
                </div>

                <div class="mt-8">
                    <h2 class="mb-4 mt-0 text-xl font-semibold">Trajets publiés</h2>
                    @if (loading) {
                        <p class="text-muted-color">Chargement des trajets…</p>
                    } @else if (myRides.length === 0) {
                        <div class="rounded-border border border-surface p-7 text-center text-muted-color">Tu n’as pas encore publié de trajet.</div>
                    } @else {
                        <div class="grid grid-cols-12 gap-4">
                            @for (ride of myRides; track ride.id) {
                                <article class="col-span-12 rounded-border border border-surface p-5 md:col-span-6">
                                    <div class="flex items-center gap-3 text-lg font-semibold"><span>{{ ride.departure }}</span><i class="pi pi-arrow-right text-primary"></i><span>{{ ride.destination }}</span></div>
                                    <p class="mb-2 mt-3 text-muted-color"><i class="pi pi-calendar mr-2"></i>{{ ride.departureAt | date:'medium' }}</p>
                                    <p class="mb-0 text-muted-color"><i class="pi pi-users mr-2"></i>{{ ride.availableSeats }} / {{ ride.totalSeats }} place(s) disponible(s)</p>
                                    @if (ride.pricePerSeat !== null) { <p class="mb-0 mt-2 text-muted-color">{{ ride.pricePerSeat }} par place</p> }
                                    @if (ride.vehicleDescription) { <p class="mb-0 mt-2 text-muted-color"><i class="pi pi-car mr-2"></i>{{ ride.vehicleDescription }}</p> }
                                    <span class="mt-4 inline-block rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">{{ statusLabel(ride.status) }}</span>
                                    <div class="mt-4 flex flex-wrap gap-2">
                                        <p-button [label]="expandedRideId === ride.id ? 'Masquer les détails' : 'Consulter'" icon="pi pi-eye" severity="secondary" (onClick)="toggleDetails(ride)" />
                                        @if (canEdit(ride)) { <p-button label="Modifier" icon="pi pi-pencil" severity="secondary" (onClick)="beginEdit(ride)" /> }
                                        @if (canReportDelay(ride)) { <p-button label="Signaler un retard" icon="pi pi-clock" severity="secondary" [disabled]="delayRideId !== null" (onClick)="toggleDelayForm(ride)" /> }
                                        @if (canCancel(ride)) { <p-button label="Annuler le trajet" icon="pi pi-times" severity="danger" [loading]="cancellingId === ride.id" (onClick)="cancelRide(ride)" /> }
                                        @if (canComplete(ride)) { <p-button label="Marquer comme terminé" icon="pi pi-check-circle" severity="secondary" [loading]="completingId === ride.id" (onClick)="completeRide(ride)" /> }
                                    </div>
                                    @if (delayFormRideId === ride.id) {
                                        <form (ngSubmit)="reportDelay(ride)" #delayForm="ngForm" class="mt-4 grid grid-cols-12 items-end gap-3 rounded-border bg-surface-50 p-4">
                                            <label class="col-span-12 sm:col-span-3">Retard (minutes)
                                                <input class="mt-2 w-full rounded-border border border-surface p-3" type="number" name="delayMinutes{{ ride.id }}" [(ngModel)]="delayMinutes" min="5" max="360" required />
                                            </label>
                                            <label class="col-span-12 sm:col-span-6">Message aux passagers (facultatif)
                                                <input class="mt-2 w-full rounded-border border border-surface p-3" name="delayMessage{{ ride.id }}" [(ngModel)]="delayMessage" maxlength="300" placeholder="Ex. Embouteillage sur la route" />
                                            </label>
                                            <div class="col-span-12 flex gap-2 sm:col-span-3">
                                                <p-button type="submit" label="Notifier les passagers" icon="pi pi-send" [loading]="delayRideId === ride.id" [disabled]="delayForm.invalid || delayRideId !== null" />
                                                <p-button type="button" label="Fermer" severity="secondary" (onClick)="toggleDelayForm(ride)" />
                                            </div>
                                        </form>
                                    }
                                    @if (expandedRideId === ride.id) {
                                        <div class="mt-4 rounded-border bg-surface-50 p-4">
                                            <p class="mb-1 font-medium">Détails du trajet</p>
                                            <p class="mb-1 text-muted-color">Départ : {{ ride.departure }} · Destination : {{ ride.destination }}</p>
                                            <p class="mb-1 text-muted-color">Date : {{ ride.departureAt | date:'full' }}</p>
                                            <p class="mb-1 text-muted-color">Véhicule : {{ ride.vehicleDescription || 'Aucun véhicule associé' }}</p>
                                            <p class="mb-0 text-muted-color">Précisions : {{ ride.notes || 'Aucune précision' }}</p>
                                        </div>
                                    }
                                </article>
                            }
                        </div>
                    }
                </div>
            } @else {
                <div>
                    <h1 class="m-0 text-3xl font-semibold">Rechercher un trajet</h1>
                    <p class="mb-0 mt-2 text-muted-color">Indiquez votre itinéraire et la date souhaitée.</p>
                </div>

                @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
                @if (bookingMessage) { <p class="mt-3 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ bookingMessage }}</p> }
                @if (bookingErrorMessage) { <p class="mt-3 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ bookingErrorMessage }}</p> }
                <form (ngSubmit)="searchRides()" #searchForm="ngForm" class="mt-6 grid grid-cols-12 items-end gap-4 rounded-border border border-surface p-5">
                    <label class="col-span-12 md:col-span-4">Départ
                        <input class="mt-2 w-full rounded-border border border-surface p-3" name="searchDeparture" [(ngModel)]="filters.departure" placeholder="Ville ou campus" />
                    </label>
                    <label class="col-span-12 md:col-span-4">Destination
                        <input class="mt-2 w-full rounded-border border border-surface p-3" name="searchDestination" [(ngModel)]="filters.destination" placeholder="Ville ou campus" />
                    </label>
                    <label class="col-span-12 md:col-span-2">Date
                        <input class="mt-2 w-full rounded-border border border-surface p-3" name="searchDate" type="date" [(ngModel)]="filters.date" />
                    </label>
                    <div class="col-span-12 md:col-span-2"><p-button type="submit" label="Rechercher" icon="pi pi-search" [loading]="loading" [disabled]="loading" styleClass="w-full" /></div>
                </form>

                <div class="mt-8">
                    <h2 class="mb-4 mt-0 text-xl font-semibold">Résultats</h2>
                    @if (loading) {
                        <p class="text-muted-color">Recherche en cours…</p>
                    } @else if (hasSearched && rides.length === 0) {
                        <div class="rounded-border border border-surface p-7 text-center text-muted-color">Aucun trajet ne correspond à cette recherche.</div>
                    } @else if (!hasSearched) {
                        <div class="rounded-border border border-surface p-7 text-center text-muted-color">Lance une recherche pour afficher les trajets disponibles.</div>
                    } @else {
                        <div class="grid grid-cols-12 gap-4">
                            @for (ride of rides; track ride.id) {
                                <article class="col-span-12 rounded-border border border-surface p-5 md:col-span-6 xl:col-span-4">
                                    <div class="flex items-center gap-3 text-lg font-semibold"><span>{{ ride.departure }}</span><i class="pi pi-arrow-right text-primary"></i><span>{{ ride.destination }}</span></div>
                                    <p class="mb-2 mt-4 text-muted-color"><i class="pi pi-user mr-2"></i>{{ ride.driverName }}</p>
                                    <p class="mb-2 text-muted-color"><i class="pi pi-calendar mr-2"></i>{{ ride.departureAt | date:'medium' }}</p>
                                    <p class="mb-0 text-muted-color"><i class="pi pi-users mr-2"></i>{{ ride.availableSeats }} place(s) disponible(s)</p>
                                    @if (ride.pricePerSeat !== null) { <p class="mb-0 mt-2 font-medium">{{ ride.pricePerSeat }} par place</p> }
                                    @if (ride.notes) { <p class="mb-0 mt-3 text-muted-color">{{ ride.notes }}</p> }
                                    <div class="mt-4 flex items-end gap-3">
                                        <label class="flex-1">Places à réserver
                                            <input class="mt-2 w-full rounded-border border border-surface p-3" type="number" min="1" [max]="ride.availableSeats" [(ngModel)]="requestedSeats[ride.id]" [ngModelOptions]="{standalone: true}" />
                                        </label>
                                        <p-button label="Réserver" icon="pi pi-ticket" [loading]="requestingRideId === ride.id" [disabled]="ride.availableSeats < 1 || requestingRideId !== null" (onClick)="requestBooking(ride)" />
                                    </div>
                                </article>
                            }
                        </div>
                    }
                </div>
            }
        </section>
    `
})
export class RidesPage implements OnInit {
    readonly auth = inject(AuthSessionService);
    private readonly rideApi = inject(RideApiService);
    private readonly bookingApi = inject(BookingApiService);
    private readonly vehicleApi = inject(VehicleApiService);
    private readonly recurringApi = inject(RecurringRideApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    rides: Ride[] = [];
    requestedSeats: Record<number, number> = {};
    requestingRideId: number | null = null;
    completingId: number | null = null;
    cancellingId: number | null = null;
    delayRideId: number | null = null;
    delayFormRideId: number | null = null;
    delayMinutes = 15;
    delayMessage = '';
    editingRideId: number | null = null;
    expandedRideId: number | null = null;
    bookingMessage = '';
    bookingErrorMessage = '';
    myRides: Ride[] = [];
    recurringPlans: RecurringRidePlan[] = [];
    plansLoading = false;
    vehicles: Vehicle[] = [];
    filters: RideSearch = { departure: '', destination: '', date: '' };
    draft = { departure: '', destination: '', departureAt: '', totalSeats: 1, notes: '', recurring: false, vehicleId: null as number | null };
    priceInput: number | null = null;
    loading = false;
    saving = false;
    hasSearched = false;
    errorMessage = '';
    successMessage = '';

    get minimumDateTime(): string {
        const date = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000);
        return date.toISOString().slice(0, 16);
    }

    ngOnInit(): void {
        if (this.auth.role() === 'CONDUCTEUR') { this.loadMyRides(); this.loadVehicles(); this.loadRecurringPlans(); }
    }

    searchRides(): void {
        this.loading = true;
        this.errorMessage = '';
        this.hasSearched = true;
        this.rideApi.search(this.filters).subscribe({
            next: (rides) => { this.rides = rides; for (const ride of rides) this.requestedSeats[ride.id] = this.requestedSeats[ride.id] ?? 1; this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = this.messageFrom(error, 'Impossible de charger les trajets. Vérifie que le serveur est démarré.'); this.loading = false; this.changeDetector.markForCheck(); }
        });
    }

    requestBooking(ride: Ride): void {
        const seats = Number(this.requestedSeats[ride.id] ?? 1);
        if (seats < 1 || seats > ride.availableSeats || this.requestingRideId !== null) return;
        this.requestingRideId = ride.id;
        this.bookingMessage = '';
        this.bookingErrorMessage = '';
        this.bookingApi.request(ride.id, seats).subscribe({
            next: () => { this.requestingRideId = null; this.bookingMessage = 'Demande de réservation envoyée. Le conducteur doit encore la confirmer.'; this.changeDetector.markForCheck(); },
            error: (error) => { this.requestingRideId = null; this.bookingErrorMessage = this.messageFrom(error, 'Impossible d’envoyer la demande. Réessaie.'); this.changeDetector.markForCheck(); }
        });
    }

    canComplete(ride: Ride): boolean {
        return (ride.status === 'PUBLISHED' || ride.status === 'FULL') && new Date(ride.departureAt).getTime() <= Date.now();
    }

    canEdit(ride: Ride): boolean {
        return (ride.status === 'PUBLISHED' || ride.status === 'FULL') && new Date(ride.departureAt).getTime() > Date.now();
    }

    canCancel(ride: Ride): boolean {
        return ride.status === 'PUBLISHED' || ride.status === 'FULL';
    }

    canReportDelay(ride: Ride): boolean {
        return this.canEdit(ride);
    }

    toggleDelayForm(ride: Ride): void {
        this.delayFormRideId = this.delayFormRideId === ride.id ? null : ride.id;
        this.delayMinutes = 15;
        this.delayMessage = '';
    }

    reportDelay(ride: Ride): void {
        if (this.delayRideId !== null || this.delayMinutes < 5 || this.delayMinutes > 360) return;
        this.delayRideId = ride.id;
        this.errorMessage = '';
        this.successMessage = '';
        this.rideApi.reportDelay(ride.id, Number(this.delayMinutes), this.delayMessage).subscribe({
            next: (updatedRide) => {
                this.delayRideId = null;
                this.delayFormRideId = null;
                this.successMessage = `Retard signalé. Le nouveau départ est prévu le ${new Date(updatedRide.departureAt).toLocaleString('fr-FR')}. Les passagers ont été notifiés.`;
                this.changeDetector.markForCheck();
                this.loadMyRides();
            },
            error: (error) => { this.delayRideId = null; this.errorMessage = this.messageFrom(error, 'Impossible de signaler le retard.'); this.changeDetector.markForCheck(); }
        });
    }

    toggleDetails(ride: Ride): void {
        this.expandedRideId = this.expandedRideId === ride.id ? null : ride.id;
    }

    beginEdit(ride: Ride): void {
        this.editingRideId = ride.id;
        this.expandedRideId = ride.id;
        this.draft = { departure: ride.departure, destination: ride.destination, departureAt: ride.departureAt.slice(0, 16), totalSeats: ride.totalSeats, notes: ride.notes ?? '', recurring: ride.recurring, vehicleId: ride.vehicleId };
        this.priceInput = ride.pricePerSeat;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    cancelEditing(): void {
        this.editingRideId = null;
        this.draft = { departure: '', destination: '', departureAt: '', totalSeats: 1, notes: '', recurring: false, vehicleId: null };
        this.priceInput = null;
    }

    cancelRide(ride: Ride): void {
        if (!window.confirm(`Annuler le trajet ${ride.departure} → ${ride.destination} ?`)) return;
        this.cancellingId = ride.id;
        this.errorMessage = '';
        this.rideApi.cancel(ride.id).subscribe({
            next: () => { this.cancellingId = null; this.successMessage = 'Le trajet a été annulé. Les passagers concernés ont été notifiés.'; this.changeDetector.markForCheck(); this.loadMyRides(); },
            error: (error) => { this.cancellingId = null; this.errorMessage = this.messageFrom(error, 'Impossible d’annuler le trajet.'); this.changeDetector.markForCheck(); }
        });
    }

    statusLabel(status: Ride['status']): string {
        return { PUBLISHED: 'Publié', FULL: 'Complet', CANCELLED: 'Annulé', COMPLETED: 'Terminé' }[status];
    }

    completeRide(ride: Ride): void {
        this.completingId = ride.id;
        this.errorMessage = '';
        this.rideApi.complete(ride.id).subscribe({
            next: () => { this.completingId = null; this.successMessage = 'Trajet terminé. Les participants peuvent maintenant laisser une évaluation.'; this.changeDetector.markForCheck(); this.loadMyRides(); },
            error: (error) => { this.completingId = null; this.errorMessage = this.messageFrom(error, 'Impossible de terminer le trajet.'); this.changeDetector.markForCheck(); }
        });
    }

    saveRide(): void {
        if (this.saving) return;
        this.saving = true;
        this.errorMessage = '';
        this.successMessage = '';
        const ride: CreateRide = {
            ...this.draft,
            pricePerSeat: this.priceInput === null || this.priceInput === undefined ? null : Number(this.priceInput),
            notes: this.draft.notes.trim() || null,
            vehicleId: this.draft.vehicleId
        };
        const request = this.editingRideId === null ? this.rideApi.publish(ride) : this.rideApi.update(this.editingRideId, ride);
        request.subscribe({
            next: () => {
                this.saving = false;
                this.successMessage = this.editingRideId === null ? 'Le trajet a été publié.' : 'Le trajet a été modifié.';
                this.cancelEditing();
                this.changeDetector.markForCheck();
                this.loadMyRides();
            },
            error: (error) => { this.errorMessage = this.messageFrom(error, 'Impossible de publier le trajet. Réessaie.'); this.saving = false; this.changeDetector.markForCheck(); }
        });
    }

    private loadVehicles(): void {
        this.vehicleApi.list().subscribe({
            next: (vehicles) => { this.vehicles = vehicles; this.changeDetector.markForCheck(); },
            error: () => { this.vehicles = []; this.changeDetector.markForCheck(); }
        });
    }

    private loadMyRides(): void {
        const userId = this.auth.user()?.id;
        if (!userId) return;
        this.loading = true;
        this.changeDetector.markForCheck();
        this.rideApi.mine().subscribe({
            next: (rides) => { this.myRides = rides; this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = this.messageFrom(error, 'Impossible de charger tes trajets.'); this.loading = false; this.changeDetector.markForCheck(); }
        });
    }

    private loadRecurringPlans(): void {
        this.plansLoading = true;
        this.recurringApi.list().subscribe({
            next: (plans) => { this.recurringPlans = plans; this.plansLoading = false; this.changeDetector.markForCheck(); },
            error: () => { this.recurringPlans = []; this.plansLoading = false; this.changeDetector.markForCheck(); }
        });
    }

    dayNames(days: string[]): string {
        const names: Record<string, string> = { MONDAY: 'Lundi', TUESDAY: 'Mardi', WEDNESDAY: 'Mercredi', THURSDAY: 'Jeudi', FRIDAY: 'Vendredi', SATURDAY: 'Samedi', SUNDAY: 'Dimanche' };
        return days.map((day) => names[day] ?? day).join(', ');
    }

    private messageFrom(error: any, fallback: string): string {
        return error?.error?.detail ?? fallback;
    }
}
