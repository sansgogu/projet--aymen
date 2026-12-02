import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CampusApiService } from './campus-api.service';
import { Campus, CampusInput } from './campus.model';

@Component({
    selector: 'app-admin-campuses-page', standalone: true, imports: [CommonModule, FormsModule, ButtonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Gestion des campus</h1>
            <p class="mb-0 mt-2 text-muted-color">Gère les campus et leurs adresses de rendez-vous proposées aux membres.</p>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (successMessage) { <p class="mt-3 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ successMessage }}</p> }
            <form (ngSubmit)="save()" #campusForm="ngForm" class="mt-6 grid grid-cols-12 items-end gap-4 rounded-border border border-surface p-5">
                <h2 class="col-span-12 m-0 text-xl font-semibold">{{ editingId ? 'Modifier le campus' : 'Ajouter un campus' }}</h2>
                <label class="col-span-12 md:col-span-4">Nom du campus
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="name" [(ngModel)]="draft.name" required maxlength="120" placeholder="Ex. Campus El Manar" />
                </label>
                <label class="col-span-12 md:col-span-3">Ville
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="city" [(ngModel)]="draft.city" required maxlength="120" placeholder="Ex. Tunis" />
                </label>
                <label class="col-span-12 md:col-span-5">Adresse / point de rendez-vous
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="address" [(ngModel)]="draft.address" required maxlength="240" placeholder="Adresse ou entrée principale" />
                </label>
                <div class="col-span-12 flex flex-wrap gap-3">
                    <p-button type="submit" [label]="editingId ? 'Enregistrer les modifications' : 'Ajouter le campus'" [icon]="editingId ? 'pi pi-check' : 'pi pi-plus'" [loading]="saving" [disabled]="campusForm.invalid || saving" />
                    @if (editingId) { <p-button type="button" label="Annuler" severity="secondary" (onClick)="cancelEdit()" /> }
                </div>
            </form>
            <div class="mb-4 mt-8 flex flex-wrap items-center justify-between gap-3">
                <h2 class="m-0 text-xl font-semibold">Campus enregistrés</h2>
                <span class="text-muted-color">{{ campuses.length }} campus</span>
            </div>
            @if (loading) { <p class="text-muted-color">Chargement…</p> }
            @else if (campuses.length === 0) { <div class="rounded-border border border-surface p-7 text-center text-muted-color">Aucun campus enregistré.</div> }
            @else {
                <div class="grid grid-cols-12 gap-4">
                    @for (campus of campuses; track campus.id) {
                        <article class="col-span-12 rounded-border border border-surface p-5 md:col-span-6">
                            <div class="flex items-start justify-between gap-3">
                                <div><h3 class="m-0 text-lg font-semibold">{{ campus.name }}</h3><p class="mb-1 mt-2 text-muted-color">{{ campus.city }}</p><p class="mb-0 text-muted-color"><i class="pi pi-map-marker mr-2"></i>{{ campus.address }}</p></div>
                                <span class="rounded-full px-3 py-1 text-sm" [ngClass]="campus.active ? 'bg-green-50 text-green-700' : 'bg-surface-100 text-muted-color'">{{ campus.active ? 'Actif' : 'Inactif' }}</span>
                            </div>
                            <div class="mt-4 flex flex-wrap gap-2">
                                <p-button label="Modifier" icon="pi pi-pencil" severity="secondary" (onClick)="edit(campus)" />
                                <p-button [label]="campus.active ? 'Désactiver' : 'Activer'" [icon]="campus.active ? 'pi pi-eye-slash' : 'pi pi-eye'" severity="secondary" [loading]="updatingId === campus.id" (onClick)="toggle(campus)" />
                            </div>
                        </article>
                    }
                </div>
            }
        </section>
    `
})
export class CampusesPage implements OnInit {
    private readonly api = inject(CampusApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    campuses: Campus[] = [];
    draft: CampusInput = { name: '', city: '', address: '' };
    editingId: number | null = null;
    updatingId: number | null = null;
    loading = false;
    saving = false;
    errorMessage = '';
    successMessage = '';

    ngOnInit(): void { this.refresh(); }
    edit(campus: Campus): void { this.editingId = campus.id; this.draft = { name: campus.name, city: campus.city, address: campus.address }; this.errorMessage = ''; this.successMessage = ''; }
    cancelEdit(): void { this.editingId = null; this.draft = { name: '', city: '', address: '' }; }
    save(): void {
        if (this.saving) return;
        this.saving = true; this.errorMessage = ''; this.successMessage = '';
        const request = this.editingId ? this.api.update(this.editingId, this.draft) : this.api.create(this.draft);
        request.subscribe({
            next: (campus) => {
                if (this.editingId) this.campuses = this.campuses.map((item) => item.id === campus.id ? campus : item);
                else this.campuses = [...this.campuses, campus].sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
                this.saving = false; this.successMessage = this.editingId ? 'Campus modifié.' : 'Campus ajouté.'; this.cancelEdit(); this.changeDetector.markForCheck();
            },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible d’enregistrer le campus.'; this.saving = false; this.changeDetector.markForCheck(); }
        });
    }
    toggle(campus: Campus): void {
        this.updatingId = campus.id; this.errorMessage = ''; this.successMessage = '';
        this.api.setActive(campus.id, !campus.active).subscribe({
            next: (updated) => { this.campuses = this.campuses.map((item) => item.id === updated.id ? updated : item); this.updatingId = null; this.successMessage = updated.active ? 'Campus activé.' : 'Campus désactivé.'; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de modifier le campus.'; this.updatingId = null; this.changeDetector.markForCheck(); }
        });
    }
    private refresh(): void {
        this.loading = true;
        this.api.all().subscribe({
            next: (campuses) => { this.campuses = campuses; this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les campus.'; this.loading = false; this.changeDetector.markForCheck(); }
        });
    }
}
