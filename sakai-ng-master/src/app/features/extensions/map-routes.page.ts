import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { Ride, RideSearch } from '@/app/features/rides/ride.model';
import { RideApiService } from '@/app/features/rides/ride-api.service';

@Component({
    selector: 'app-map-routes-page',
    standalone: true,
    imports: [CommonModule, DatePipe, FormsModule, ButtonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Carte et itinéraires</h1>
            <p class="mb-0 mt-2 text-muted-color">Trouve un trajet et ouvre son itinéraire dans Google Maps.</p>

            <form (ngSubmit)="search()" #searchForm="ngForm" class="mt-6 grid grid-cols-12 items-end gap-4 rounded-border border border-surface p-5">
                <label class="col-span-12 md:col-span-4">Départ
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="departure" [(ngModel)]="filters.departure" placeholder="Ville de départ" />
                </label>
                <label class="col-span-12 md:col-span-4">Destination
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="destination" [(ngModel)]="filters.destination" placeholder="Ville d’arrivée" />
                </label>
                <label class="col-span-12 md:col-span-2">Date
                    <input class="mt-2 w-full rounded-border border border-surface p-3" type="date" name="date" [(ngModel)]="filters.date" />
                </label>
                <div class="col-span-12 md:col-span-2"><p-button type="submit" label="Rechercher" icon="pi pi-search" [loading]="loading" styleClass="w-full" /></div>
            </form>

            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            <h2 class="mb-4 mt-8 text-xl font-semibold">{{ searched ? 'Résultats' : 'Trajets à venir' }}</h2>
            @if (loading) { <p class="text-muted-color">Recherche des trajets…</p> }
            @else if (rides.length === 0) { <div class="rounded-border border border-surface p-7 text-center text-muted-color">Aucun trajet trouvé. Essaie d’autres villes ou une autre date.</div> }
            @else {
                <div class="grid grid-cols-12 gap-4">
                    @for (ride of rides; track ride.id) {
                        <article class="col-span-12 rounded-border border border-surface p-5 md:col-span-6">
                            <div class="flex items-center gap-3 text-lg font-semibold"><span>{{ ride.departure }}</span><i class="pi pi-arrow-right text-primary"></i><span>{{ ride.destination }}</span></div>
                            <p class="mb-2 mt-3 text-muted-color"><i class="pi pi-calendar mr-2"></i>{{ ride.departureAt | date:'medium' }}</p>
                            <p class="mb-2 text-muted-color"><i class="pi pi-user mr-2"></i>Conducteur : {{ ride.driverName }}</p>
                            <p class="mb-4 text-muted-color"><i class="pi pi-users mr-2"></i>{{ ride.availableSeats }} place(s) disponible(s)</p>
                            @if (ride.notes) { <p class="mb-4 text-muted-color">{{ ride.notes }}</p> }
                            <a class="inline-flex items-center gap-2 rounded-border bg-primary px-4 py-3 font-medium text-white no-underline hover:opacity-90" [href]="mapUrl(ride)" target="_blank" rel="noopener noreferrer">
                                <i class="pi pi-map"></i>Voir l’itinéraire
                            </a>
                        </article>
                    }
                </div>
            }
            <p class="mt-6 text-sm text-muted-color">Le calcul cartographique s’ouvre dans un nouvel onglet. Aucune clé API n’est requise.</p>
        </section>
    `
})
export class MapRoutesPage implements OnInit {
    private readonly api = inject(RideApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    filters: RideSearch = { departure: '', destination: '', date: '' };
    rides: Ride[] = [];
    loading = false;
    searched = false;
    errorMessage = '';

    ngOnInit(): void { this.loadUpcoming(); }

    loadUpcoming(): void { this.load({}); }
    search(): void { this.searched = true; this.load(this.filters); }

    mapUrl(ride: Ride): string {
        const params = new URLSearchParams({ api: '1', origin: ride.departure, destination: ride.destination, travelmode: 'driving' });
        return `https://www.google.com/maps/dir/?${params.toString()}`;
    }

    private load(filters: RideSearch): void {
        this.loading = true; this.errorMessage = '';
        this.api.search(filters).subscribe({
            next: (rides) => { this.rides = rides; this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les trajets.'; this.loading = false; this.changeDetector.markForCheck(); }
        });
    }
}
