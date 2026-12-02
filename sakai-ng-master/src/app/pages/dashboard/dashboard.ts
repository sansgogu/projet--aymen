import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { AuthSessionService } from '@/app/core/auth/auth-session.service';
import { BookingApiService } from '@/app/features/bookings/booking-api.service';
import { Booking } from '@/app/features/bookings/booking.model';
import { RideApiService } from '@/app/features/rides/ride-api.service';
import { Ride } from '@/app/features/rides/ride.model';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, DatePipe, RouterLink, ButtonModule],
    template: `
        <div class="grid grid-cols-12 gap-6">
            <div class="col-span-12 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 class="m-0 text-3xl font-semibold">Tableau de bord</h1>
                    <p class="mt-2 mb-0 text-muted-color">Organisez vos déplacements vers le campus.</p>
                </div>
                @if (auth.role() === 'CONDUCTEUR') {
                    <p-button label="Proposer un trajet" icon="pi pi-plus" routerLink="/trajets" />
                }
            </div>

            @if (errorMessage) {
                <p class="col-span-12 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p>
            }

            <section class="col-span-12 grid grid-cols-12 gap-4" aria-label="Résumé de l’activité">
                @for (stat of stats; track stat.label) {
                    <article class="col-span-12 sm:col-span-6 xl:col-span-3 card mb-0">
                        <div class="flex items-center justify-between">
                            <div>
                                <span class="block text-muted-color">{{ stat.label }}</span>
                                <strong class="mt-2 block text-2xl">{{ loading ? '…' : stat.value }}</strong>
                            </div>
                            <i [class]="stat.icon + ' text-primary text-2xl'"></i>
                        </div>
                    </article>
                }
            </section>

            <section class="col-span-12 xl:col-span-7 card">
                <div class="mb-4 flex items-center justify-between">
                    <h2 class="m-0 text-xl font-semibold">{{ auth.role() === 'CONDUCTEUR' ? 'Mes prochains trajets' : 'Prochains trajets' }}</h2>
                    <a routerLink="/trajets" class="text-primary">Voir les trajets</a>
                </div>
                @if (loading) {
                    <p class="py-8 text-center text-muted-color">Chargement des trajets…</p>
                } @else if (upcomingRides.length === 0) {
                    <div class="flex flex-col items-center gap-3 py-8 text-center">
                        <i class="pi pi-map text-3xl text-primary"></i>
                        <p class="m-0 text-muted-color">Aucun trajet à venir pour le moment.</p>
                        @if (auth.role() === 'CONDUCTEUR') {
                            <p-button label="Proposer un trajet" icon="pi pi-plus" severity="secondary" routerLink="/trajets" />
                        } @else {
                            <p-button label="Rechercher un trajet" icon="pi pi-search" severity="secondary" routerLink="/trajets" />
                        }
                    </div>
                } @else {
                    <div class="grid grid-cols-12 gap-3">
                        @for (ride of upcomingRides; track ride.id) {
                            <article class="col-span-12 rounded-border border border-surface p-4">
                                <div class="flex flex-wrap items-center justify-between gap-2">
                                    <div class="flex items-center gap-2 text-lg font-semibold">
                                        <span>{{ ride.departure }}</span><i class="pi pi-arrow-right text-primary"></i><span>{{ ride.destination }}</span>
                                    </div>
                                    <span class="text-muted-color">{{ ride.departureAt | date:'medium' }}</span>
                                </div>
                                <p class="mb-0 mt-2 text-muted-color">Conducteur : {{ ride.driverName }} · {{ ride.availableSeats }} place(s) disponible(s)</p>
                            </article>
                        }
                    </div>
                }
            </section>

            <section class="col-span-12 xl:col-span-5 card">
                <div class="mb-4 flex items-center justify-between">
                    <h2 class="m-0 text-xl font-semibold">{{ auth.role() === 'CONDUCTEUR' ? 'Demandes reçues' : 'Mes réservations' }}</h2>
                    <a routerLink="/reservations" class="text-primary">Tout voir</a>
                </div>
                @if (loading) {
                    <p class="py-8 text-center text-muted-color">Chargement des réservations…</p>
                } @else if (recentBookings.length === 0) {
                    <div class="flex flex-col items-center gap-3 py-8 text-center">
                        <i class="pi pi-ticket text-3xl text-primary"></i>
                        <p class="m-0 text-muted-color">{{ auth.role() === 'CONDUCTEUR' ? 'Aucune demande reçue pour le moment.' : 'Tu n’as pas encore de réservation.' }}</p>
                        <a routerLink="/reservations" class="text-primary">Consulter les réservations</a>
                    </div>
                } @else {
                    <div class="flex flex-col gap-3">
                        @for (booking of recentBookings; track booking.id) {
                            <article class="rounded-border border border-surface p-4">
                                <div class="flex items-center justify-between gap-2">
                                    <span class="font-semibold">{{ booking.departure }} → {{ booking.destination }}</span>
                                    <span class="rounded-full bg-primary/10 px-3 py-1 text-sm">{{ booking.status === 'PENDING' ? 'En attente' : booking.status === 'ACCEPTED' ? 'Acceptée' : booking.status === 'REJECTED' ? 'Refusée' : 'Annulée' }}</span>
                                </div>
                                <p class="mb-0 mt-2 text-muted-color">{{ auth.role() === 'CONDUCTEUR' ? 'Passager : ' + booking.passengerName : 'Trajet #' + booking.rideId }} · {{ booking.seats }} place(s)</p>
                            </article>
                        }
                    </div>
                }
            </section>
        </div>
    `
})
export class Dashboard implements OnInit {
    readonly auth = inject(AuthSessionService);
    private readonly ridesApi = inject(RideApiService);
    private readonly bookingsApi = inject(BookingApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);

    stats = [
        { label: 'Trajets disponibles', value: 0, icon: 'pi pi-car' },
        { label: 'Mes trajets proposés', value: 0, icon: 'pi pi-send' },
        { label: 'Réservations en attente', value: 0, icon: 'pi pi-clock' },
        { label: 'Places partagées', value: 0, icon: 'pi pi-users' }
    ];
    upcomingRides: Ride[] = [];
    recentBookings: Booking[] = [];
    loading = true;
    errorMessage = '';
    private completedLoads = 0;

    ngOnInit(): void {
        const user = this.auth.user();
        if (!user) {
            this.loading = false;
            this.errorMessage = 'Session utilisateur introuvable. Reconnecte-toi.';
            return;
        }

        this.ridesApi.search().subscribe({
            next: (rides) => {
                const communityRides = rides.filter((ride) => ride.driverId !== user.id);
                this.upcomingRides = this.auth.role() === 'CONDUCTEUR'
                    ? rides.filter((ride) => ride.driverId === user.id).slice(0, 4)
                    : communityRides.slice(0, 4);
                this.updateStats({ available: communityRides.length });
                this.finishLoad();
            },
            error: () => { this.errorMessage = 'Impossible de charger les trajets disponibles.'; this.finishLoad(); }
        });

        if (this.auth.role() === 'CONDUCTEUR') {
            this.ridesApi.mine().subscribe({
                next: (rides) => {
                    const activeRides = rides.filter((ride) => ride.status === 'PUBLISHED' || ride.status === 'FULL');
                    this.upcomingRides = activeRides.filter((ride) => new Date(ride.departureAt).getTime() > Date.now()).slice(0, 4);
                    this.updateStats({ mine: activeRides.length });
                    this.finishLoad();
                },
                error: () => { this.errorMessage = 'Impossible de charger tes trajets. Vérifie ton rôle conducteur puis reconnecte-toi.'; this.finishLoad(); }
            });
            this.bookingsApi.forDriver(user.id).subscribe({
                next: (bookings) => {
                    this.recentBookings = bookings.filter((booking) => booking.status === 'PENDING' || booking.status === 'ACCEPTED').slice(0, 4);
                    this.updateStats({ pending: bookings.filter((booking) => booking.status === 'PENDING').length, shared: bookings.filter((booking) => booking.status === 'ACCEPTED').reduce((sum, booking) => sum + booking.seats, 0) });
                    this.finishLoad();
                },
                error: () => { this.errorMessage = 'Impossible de charger les réservations reçues.'; this.finishLoad(); }
            });
        } else {
            this.bookingsApi.forPassenger(user.id).subscribe({
                next: (bookings) => {
                    this.recentBookings = bookings.filter((booking) => booking.status === 'PENDING' || booking.status === 'ACCEPTED').slice(0, 4);
                    this.updateStats({ mine: bookings.length, pending: bookings.filter((booking) => booking.status === 'PENDING').length, shared: bookings.filter((booking) => booking.status === 'ACCEPTED').reduce((sum, booking) => sum + booking.seats, 0) });
                    this.finishLoad();
                },
                error: () => { this.errorMessage = 'Impossible de charger tes réservations.'; this.finishLoad(); }
            });
        }
    }

    private updateStats(values: { available?: number; mine?: number; pending?: number; shared?: number }): void {
        if (this.auth.role() === 'PASSAGER') this.stats[1].label = 'Mes réservations';
        this.stats = this.stats.map((stat, index) => ({
            ...stat,
            value: index === 0 ? values.available ?? stat.value : index === 1 ? values.mine ?? stat.value : index === 2 ? values.pending ?? stat.value : values.shared ?? stat.value
        }));
        this.changeDetector.markForCheck();
    }

    private finishLoad(): void {
        this.completedLoads++;
        if (this.completedLoads >= (this.auth.role() === "CONDUCTEUR" ? 3 : 2)) this.loading = false;
        this.changeDetector.markForCheck();
    }
}

