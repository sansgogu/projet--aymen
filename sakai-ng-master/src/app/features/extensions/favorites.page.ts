import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { FavoriteRouteApiService } from './favorite-route-api.service';
import { FavoriteRoute } from './favorite-route.model';

@Component({
    selector: 'app-favorites-page',
    standalone: true,
    imports: [CommonModule, DatePipe, FormsModule, ButtonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Favoris et alertes</h1>
            <p class="mb-0 mt-2 text-muted-color">Enregistre tes itinéraires ; nous t’avertirons quand un trajet correspondant sera publié.</p>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (successMessage) { <p class="mt-3 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ successMessage }}</p> }

            <form (ngSubmit)="save()" #favoriteForm="ngForm" class="mt-6 grid grid-cols-12 items-end gap-4 rounded-border border border-surface p-5">
                <h2 class="col-span-12 m-0 text-xl font-semibold">Ajouter un itinéraire favori</h2>
                <label class="col-span-12 md:col-span-5">Départ
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="departure" [(ngModel)]="departure" required maxlength="120" placeholder="Ex. Tunis" />
                </label>
                <label class="col-span-12 md:col-span-5">Destination
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="destination" [(ngModel)]="destination" required maxlength="120" placeholder="Ex. Campus El Manar" />
                </label>
                <div class="col-span-12 md:col-span-2"><p-button type="submit" label="Enregistrer" icon="pi pi-heart" [loading]="saving" [disabled]="favoriteForm.invalid || saving" styleClass="w-full" /></div>
            </form>

            <h2 class="mb-4 mt-8 text-xl font-semibold">Mes itinéraires enregistrés</h2>
            @if (loading) { <p class="text-muted-color">Chargement des favoris…</p> }
            @else if (favorites.length === 0) { <div class="rounded-border border border-surface p-7 text-center text-muted-color">Aucun itinéraire favori. Ajoute un trajet pour recevoir une alerte lors d’une publication correspondante.</div> }
            @else {
                <div class="grid grid-cols-12 gap-4">
                    @for (favorite of favorites; track favorite.id) {
                        <article class="col-span-12 flex flex-wrap items-center justify-between gap-4 rounded-border border border-surface p-5 md:col-span-6">
                            <div>
                                <div class="flex items-center gap-3 text-lg font-semibold"><span>{{ favorite.departure }}</span><i class="pi pi-arrow-right text-primary"></i><span>{{ favorite.destination }}</span></div>
                                <small class="mt-2 block text-muted-color">Ajouté le {{ favorite.createdAt | date:'mediumDate' }}</small>
                                <small class="mt-1 block text-primary"><i class="pi pi-bell mr-1"></i>Alerte active pour les nouveaux trajets</small>
                            </div>
                            <p-button label="Supprimer" icon="pi pi-trash" severity="secondary" [loading]="deletingId === favorite.id" (onClick)="remove(favorite)" />
                        </article>
                    }
                </div>
            }
        </section>
    `
})
export class FavoritesPage implements OnInit {
    private readonly api = inject(FavoriteRouteApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    favorites: FavoriteRoute[] = [];
    departure = '';
    destination = '';
    loading = false;
    saving = false;
    deletingId: number | null = null;
    errorMessage = '';
    successMessage = '';

    ngOnInit(): void { this.refresh(); }

    refresh(): void {
        this.loading = true;
        this.api.list().subscribe({
            next: (items) => { this.favorites = items; this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les favoris.'; this.loading = false; this.changeDetector.markForCheck(); }
        });
    }

    save(): void {
        if (this.saving) return;
        this.saving = true;
        this.errorMessage = '';
        this.successMessage = '';
        this.api.create({ departure: this.departure.trim(), destination: this.destination.trim() }).subscribe({
            next: (favorite) => { this.favorites = [favorite, ...this.favorites]; this.departure = ''; this.destination = ''; this.saving = false; this.successMessage = 'Itinéraire enregistré. Tu seras averti à la publication d’un trajet correspondant.'; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible d’enregistrer cet itinéraire.'; this.saving = false; this.changeDetector.markForCheck(); }
        });
    }

    remove(favorite: FavoriteRoute): void {
        this.deletingId = favorite.id;
        this.errorMessage = '';
        this.api.delete(favorite.id).subscribe({
            next: () => { this.favorites = this.favorites.filter((item) => item.id !== favorite.id); this.deletingId = null; this.successMessage = 'Itinéraire et alerte supprimés.'; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de supprimer cet itinéraire.'; this.deletingId = null; this.changeDetector.markForCheck(); }
        });
    }
}
