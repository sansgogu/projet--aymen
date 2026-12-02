import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { AuthSessionService } from '@/app/core/auth/auth-session.service';
import { BookingApiService } from './booking-api.service';
import { Booking, BookingStatus } from './booking.model';

@Component({
    selector: 'app-bookings-page',
    standalone: true,
    imports: [CommonModule, DatePipe, ButtonModule],
    template: `
        <section class="card">
            @if (auth.role() === 'CONDUCTEUR') {
                <h1 class="m-0 text-3xl font-semibold">Demandes reçues</h1>
                <p class="mt-2 text-muted-color">Accepte ou refuse les demandes des passagers pour tes trajets.</p>
            } @else {
                <h1 class="m-0 text-3xl font-semibold">Mes réservations</h1>
                <p class="mt-2 text-muted-color">Suis tes demandes et tes places confirmées.</p>
            }

            @if (successMessage) { <p class="mt-5 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ successMessage }}</p> }
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }

            @if (loading) {
                <p class="mt-6 text-muted-color">Chargement des réservations…</p>
            } @else if (bookings.length === 0) {
                <div class="mt-6 rounded-border border border-surface p-8 text-center">
                    <i [class]="(auth.role() === 'CONDUCTEUR' ? 'pi pi-inbox' : 'pi pi-ticket') + ' text-3xl text-primary'"></i>
                    <p class="mb-0 mt-3 text-muted-color">{{ auth.role() === 'CONDUCTEUR' ? 'Aucune demande reçue pour le moment.' : 'Tu n’as pas encore de réservation.' }}</p>
                </div>
            } @else {
                <div class="mt-6 grid grid-cols-12 gap-4">
                    @for (booking of bookings; track booking.id) {
                        <article class="col-span-12 rounded-border border border-surface p-5 lg:col-span-6">
                            <div class="flex flex-wrap items-center justify-between gap-3">
                                <div class="flex items-center gap-3 text-lg font-semibold"><span>{{ booking.departure }}</span><i class="pi pi-arrow-right text-primary"></i><span>{{ booking.destination }}</span></div>
                                <span [class]="statusClass(booking.status)">{{ statusLabel(booking.status) }}</span>
                            </div>
                            <p class="mb-2 mt-4 text-muted-color">{{ auth.role() === 'CONDUCTEUR' ? 'Passager' : 'Conducteur' }} : {{ auth.role() === 'CONDUCTEUR' ? booking.passengerName : 'Trajet #' + booking.rideId }}</p>
                            <p class="mb-4 text-muted-color">{{ booking.seats }} place(s) · demande du {{ booking.createdAt | date:'short' }}</p>
                            @if (auth.role() === 'CONDUCTEUR' && booking.status === 'PENDING') {
                                <div class="flex flex-wrap gap-2">
                                    <p-button label="Accepter" icon="pi pi-check" [loading]="busyId === booking.id" (onClick)="changeStatus(booking, 'ACCEPTED')" />
                                    <p-button label="Refuser" icon="pi pi-times" severity="secondary" [loading]="busyId === booking.id" (onClick)="changeStatus(booking, 'REJECTED')" />
                                </div>
                            }
                            @if (auth.role() === 'PASSAGER' && (booking.status === 'PENDING' || booking.status === 'ACCEPTED')) {
                                <p-button label="Annuler la demande" icon="pi pi-times" severity="secondary" [loading]="busyId === booking.id" (onClick)="changeStatus(booking, 'CANCELLED')" />
                            }
                        </article>
                    }
                </div>
            }
        </section>
    `
})
export class BookingsPage implements OnInit {
    readonly auth = inject(AuthSessionService);
    private readonly api = inject(BookingApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    bookings: Booking[] = [];
    loading = false;
    busyId: number | null = null;
    errorMessage = '';
    successMessage = '';

    ngOnInit(): void { this.refresh(); }

    refresh(): void {
        const userId = this.auth.user()?.id;
        if (!userId) return;
        this.loading = true;
        this.errorMessage = '';
        const request = this.auth.role() === 'CONDUCTEUR' ? this.api.forDriver(userId) : this.api.forPassenger(userId);
        request.subscribe({
            next: (bookings) => { this.bookings = bookings; this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = this.messageFrom(error, 'Impossible de charger les réservations.'); this.loading = false; this.changeDetector.markForCheck(); }
        });
    }

    changeStatus(booking: Booking, status: BookingStatus): void {
        this.busyId = booking.id;
        this.errorMessage = '';
        this.successMessage = '';
        this.api.updateStatus(booking.id, status).subscribe({
            next: () => {
                this.busyId = null;
                this.successMessage = status === 'ACCEPTED' ? 'Réservation acceptée ; le nombre de places a été mis à jour.' : status === 'REJECTED' ? 'Demande refusée.' : 'Réservation annulée.';
                this.changeDetector.markForCheck();
                this.refresh();
            },
            error: (error) => { this.errorMessage = this.messageFrom(error, 'Impossible de mettre à jour cette réservation.'); this.busyId = null; this.changeDetector.markForCheck(); }
        });
    }

    statusLabel(status: BookingStatus): string {
        return { PENDING: 'En attente', ACCEPTED: 'Acceptée', REJECTED: 'Refusée', CANCELLED: 'Annulée' }[status];
    }

    statusClass(status: BookingStatus): string {
        const style = status === 'ACCEPTED' ? 'bg-green-100 text-green-700' : status === 'REJECTED' || status === 'CANCELLED' ? 'bg-surface-200 text-muted-color' : 'bg-orange-100 text-orange-700';
        return `rounded-full px-3 py-1 text-sm ${style}`;
    }

    private messageFrom(error: any, fallback: string): string { return error?.error?.detail ?? fallback; }
}
