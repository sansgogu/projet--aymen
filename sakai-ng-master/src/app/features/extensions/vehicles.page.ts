import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { VehicleApiService } from './vehicle-api.service';
import { Vehicle, VehicleInput } from './vehicle.model';

const emptyVehicle = (): VehicleInput => ({ registrationNumber: '', brand: '', model: '', passengerSeats: 1, color: '' });

@Component({
    selector: 'app-vehicles-page',
    standalone: true,
    imports: [CommonModule, FormsModule, ButtonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Mes véhicules</h1>
            <p class="mb-0 mt-2 text-muted-color">Enregistre les véhicules que tu utilises pour tes trajets.</p>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (successMessage) { <p class="mt-3 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ successMessage }}</p> }

            <form (ngSubmit)="save()" #vehicleForm="ngForm" class="mt-6 grid grid-cols-12 gap-4 rounded-border border border-surface p-5">
                <h2 class="col-span-12 m-0 text-xl font-semibold">{{ editingId === null ? 'Ajouter un véhicule' : 'Modifier le véhicule' }}</h2>
                <label class="col-span-12 md:col-span-4">Immatriculation
                    <input class="mt-2 w-full rounded-border border border-surface p-3 uppercase" name="registrationNumber" [(ngModel)]="draft.registrationNumber" required maxlength="20" />
                </label>
                <label class="col-span-12 md:col-span-4">Marque
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="brand" [(ngModel)]="draft.brand" required maxlength="50" placeholder="Ex. Toyota" />
                </label>
                <label class="col-span-12 md:col-span-4">Modèle
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="model" [(ngModel)]="draft.model" required maxlength="60" placeholder="Ex. Yaris" />
                </label>
                <label class="col-span-12 md:col-span-4">Places passagers
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="passengerSeats" type="number" [(ngModel)]="draft.passengerSeats" min="1" max="8" required />
                </label>
                <label class="col-span-12 md:col-span-4">Couleur (facultatif)
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="color" [(ngModel)]="draft.color" maxlength="30" />
                </label>
                <div class="col-span-12 flex flex-wrap gap-2">
                    <p-button type="submit" [label]="editingId === null ? 'Ajouter' : 'Enregistrer'" icon="pi pi-check" [loading]="saving" [disabled]="vehicleForm.invalid || saving" />
                    @if (editingId !== null) { <p-button type="button" label="Annuler" severity="secondary" (onClick)="resetForm()" /> }
                </div>
            </form>

            <div class="mt-8">
                <h2 class="mb-4 mt-0 text-xl font-semibold">Véhicules enregistrés</h2>
                @if (loading) { <p class="text-muted-color">Chargement…</p> }
                @else if (vehicles.length === 0) { <div class="rounded-border border border-surface p-7 text-center text-muted-color">Aucun véhicule enregistré.</div> }
                @else {
                    <div class="grid grid-cols-12 gap-4">
                        @for (vehicle of vehicles; track vehicle.id) {
                            <article class="col-span-12 flex flex-wrap items-center justify-between gap-4 rounded-border border border-surface p-5 md:col-span-6">
                                <div>
                                    <h3 class="m-0 text-lg font-semibold">{{ vehicle.brand }} {{ vehicle.model }}</h3>
                                    <p class="mb-1 mt-2 text-muted-color">{{ vehicle.registrationNumber }} · {{ vehicle.passengerSeats }} place(s) passager</p>
                                    @if (vehicle.color) { <small class="text-muted-color">{{ vehicle.color }}</small> }
                                </div>
                                <div class="flex gap-2">
                                    <p-button label="Modifier" icon="pi pi-pencil" severity="secondary" (onClick)="edit(vehicle)" />
                                    <p-button label="Supprimer" icon="pi pi-trash" severity="danger" [loading]="deletingId === vehicle.id" (onClick)="remove(vehicle)" />
                                </div>
                            </article>
                        }
                    </div>
                }
            </div>
        </section>
    `
})
export class VehiclesPage implements OnInit {
    private readonly api = inject(VehicleApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    vehicles: Vehicle[] = [];
    draft = emptyVehicle();
    editingId: number | null = null;
    deletingId: number | null = null;
    loading = false;
    saving = false;
    errorMessage = '';
    successMessage = '';

    ngOnInit(): void { this.refresh(); }

    refresh(): void {
        this.loading = true;
        this.api.list().subscribe({
            next: (items) => { this.vehicles = items; this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les véhicules.'; this.loading = false; this.changeDetector.markForCheck(); }
        });
    }

    save(): void {
        if (this.saving) return;
        this.saving = true;
        this.errorMessage = '';
        this.successMessage = '';
        const data: VehicleInput = { ...this.draft, registrationNumber: this.draft.registrationNumber.trim().toUpperCase(), brand: this.draft.brand.trim(), model: this.draft.model.trim(), color: this.draft.color?.trim() || null };
        const request = this.editingId === null ? this.api.create(data) : this.api.update(this.editingId, data);
        request.subscribe({
            next: () => { this.saving = false; this.successMessage = this.editingId === null ? 'Véhicule ajouté.' : 'Véhicule modifié.'; this.resetForm(); this.refresh(); this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible d’enregistrer ce véhicule.'; this.saving = false; this.changeDetector.markForCheck(); }
        });
    }

    edit(vehicle: Vehicle): void {
        this.editingId = vehicle.id;
        this.draft = { registrationNumber: vehicle.registrationNumber, brand: vehicle.brand, model: vehicle.model, passengerSeats: vehicle.passengerSeats, color: vehicle.color ?? '' };
        this.successMessage = '';
    }

    remove(vehicle: Vehicle): void {
        this.deletingId = vehicle.id;
        this.errorMessage = '';
        this.api.delete(vehicle.id).subscribe({
            next: () => { this.vehicles = this.vehicles.filter((item) => item.id !== vehicle.id); this.deletingId = null; this.successMessage = 'Véhicule supprimé.'; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de supprimer ce véhicule.'; this.deletingId = null; this.changeDetector.markForCheck(); }
        });
    }

    resetForm(): void { this.draft = emptyVehicle(); this.editingId = null; }
}
