import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CreateRecurringRidePlan, RecurringRidePlan } from './recurring-ride.model';
import { RecurringRideApiService } from './recurring-ride-api.service';

@Component({
    selector: 'app-recurring-rides-page',
    standalone: true,
    imports: [CommonModule, FormsModule, ButtonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Trajets réguliers</h1>
            <p class="mb-0 mt-2 text-muted-color">Crée une série de trajets. Les occurrences sont publiées automatiquement jusqu’à 14 jours à l’avance.</p>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (successMessage) { <p class="mt-3 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ successMessage }}</p> }

            <form (ngSubmit)="save()" #planForm="ngForm" class="mt-6 grid grid-cols-12 items-end gap-4 rounded-border border border-surface p-5">
                <h2 class="col-span-12 m-0 text-xl font-semibold">Nouvelle série</h2>
                <label class="col-span-12 md:col-span-6">Départ
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="departure" [(ngModel)]="form.departure" required maxlength="120" placeholder="Ex. Tunis" />
                </label>
                <label class="col-span-12 md:col-span-6">Destination
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="destination" [(ngModel)]="form.destination" required maxlength="120" placeholder="Ex. Campus El Manar" />
                </label>
                <fieldset class="col-span-12 rounded-border border border-surface p-4">
                    <legend class="px-2">Jours de départ</legend>
                    <div class="flex flex-wrap gap-x-5 gap-y-3">
                        @for (day of weekdays; track day.value) {
                            <label class="flex items-center gap-2"><input type="checkbox" [checked]="selectedDays.includes(day.value)" (change)="toggleDay(day.value, $event)" />{{ day.label }}</label>
                        }
                    </div>
                </fieldset>
                <label class="col-span-12 md:col-span-3">À partir du
                    <input class="mt-2 w-full rounded-border border border-surface p-3" type="date" name="startDate" [(ngModel)]="form.startDate" required [min]="today" />
                </label>
                <label class="col-span-12 md:col-span-3">Jusqu’au
                    <input class="mt-2 w-full rounded-border border border-surface p-3" type="date" name="endDate" [(ngModel)]="form.endDate" required [min]="form.startDate || today" />
                </label>
                <label class="col-span-12 md:col-span-3">Heure
                    <input class="mt-2 w-full rounded-border border border-surface p-3" type="time" name="departureTime" [(ngModel)]="form.departureTime" required />
                </label>
                <label class="col-span-6 md:col-span-1">Places
                    <input class="mt-2 w-full rounded-border border border-surface p-3" type="number" name="seats" [(ngModel)]="form.totalSeats" required min="1" max="8" />
                </label>
                <label class="col-span-6 md:col-span-2">Prix/place (facultatif)
                    <input class="mt-2 w-full rounded-border border border-surface p-3" type="number" name="price" [(ngModel)]="form.pricePerSeat" min="0" step="0.01" />
                </label>
                <label class="col-span-12">Précisions (facultatif)
                    <textarea class="mt-2 w-full rounded-border border border-surface p-3" name="notes" [(ngModel)]="form.notes" maxlength="500" rows="2" placeholder="Point de rencontre, informations utiles…"></textarea>
                </label>
                <div class="col-span-12"><p-button type="submit" label="Créer et publier la série" icon="pi pi-calendar-plus" [loading]="saving" [disabled]="planForm.invalid || saving || selectedDays.length === 0" /></div>
            </form>

            <h2 class="mb-4 mt-8 text-xl font-semibold">Mes séries</h2>
            @if (loading) { <p class="text-muted-color">Chargement…</p> }
            @else if (plans.length === 0) { <div class="rounded-border border border-surface p-7 text-center text-muted-color">Aucune série enregistrée.</div> }
            @else {
                <div class="grid grid-cols-12 gap-4">
                    @for (plan of plans; track plan.id) {
                        <article class="col-span-12 rounded-border border border-surface p-5 md:col-span-6">
                            <div class="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <div class="flex items-center gap-3 text-lg font-semibold">{{ plan.departure }} <i class="pi pi-arrow-right text-primary"></i> {{ plan.destination }}</div>
                                    <p class="mb-2 mt-3 text-muted-color">{{ dayNames(plan.daysOfWeek) }} · {{ plan.departureTime }}</p>
                                    <p class="mb-2 text-muted-color">Du {{ plan.startDate | date:'mediumDate' }} au {{ plan.endDate | date:'mediumDate' }}</p>
                                    <p class="mb-0 text-primary">{{ plan.generatedRides }} occurrence(s) publiée(s) à venir</p>
                                </div>
                                <span class="rounded-full px-3 py-1" [ngClass]="plan.active ? 'bg-green-50 text-green-700' : 'bg-surface-100 text-muted-color'">{{ plan.active ? 'Active' : 'Suspendue' }}</span>
                            </div>
                            <p-button class="mt-4 block" [label]="plan.active ? 'Suspendre la série' : 'Reprendre la série'" [icon]="plan.active ? 'pi pi-pause' : 'pi pi-play'" severity="secondary" [loading]="updatingId === plan.id" (onClick)="toggle(plan)" />
                        </article>
                    }
                </div>
            }
        </section>
    `
})
export class RecurringRidesPage implements OnInit {
    private readonly api = inject(RecurringRideApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    readonly weekdays = [
        { value: 'MONDAY', label: 'Lundi' }, { value: 'TUESDAY', label: 'Mardi' }, { value: 'WEDNESDAY', label: 'Mercredi' },
        { value: 'THURSDAY', label: 'Jeudi' }, { value: 'FRIDAY', label: 'Vendredi' }, { value: 'SATURDAY', label: 'Samedi' }, { value: 'SUNDAY', label: 'Dimanche' }
    ];
    readonly today = this.localDate(0);
    selectedDays: string[] = [];
    plans: RecurringRidePlan[] = [];
    form: Omit<CreateRecurringRidePlan, 'daysOfWeek' | 'vehicleId'> = {
        departure: '', destination: '', startDate: this.localDate(1), endDate: this.localDate(30), departureTime: '08:00',
        totalSeats: 1, pricePerSeat: null, notes: null
    };
    loading = false;
    saving = false;
    updatingId: number | null = null;
    errorMessage = '';
    successMessage = '';

    ngOnInit(): void { this.refresh(); }
    toggleDay(day: string, event: Event): void {
        if ((event.target as HTMLInputElement).checked) this.selectedDays = [...this.selectedDays, day];
        else this.selectedDays = this.selectedDays.filter((item) => item !== day);
    }
    dayNames(days: string[]): string { return days.map((day) => this.weekdays.find((item) => item.value === day)?.label ?? day).join(', '); }
    refresh(): void {
        this.loading = true;
        this.api.list().subscribe({
            next: (plans) => { this.plans = plans; this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les séries.'; this.loading = false; this.changeDetector.markForCheck(); }
        });
    }
    save(): void {
        if (!this.selectedDays.length || this.saving) return;
        this.saving = true; this.errorMessage = ''; this.successMessage = '';
        this.api.create({ ...this.form, daysOfWeek: this.selectedDays, vehicleId: null }).subscribe({
            next: (plan) => { this.plans = [plan, ...this.plans]; this.saving = false; this.successMessage = `${plan.generatedRides} trajet(s) publié(s) pour les 14 prochains jours.`; this.form.departure = ''; this.form.destination = ''; this.selectedDays = []; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de créer cette série.'; this.saving = false; this.changeDetector.markForCheck(); }
        });
    }
    toggle(plan: RecurringRidePlan): void {
        this.updatingId = plan.id; this.errorMessage = ''; this.successMessage = '';
        this.api.setActive(plan.id, !plan.active).subscribe({
            next: (updated) => { this.plans = this.plans.map((item) => item.id === updated.id ? updated : item); this.updatingId = null; this.successMessage = updated.active ? 'La série est reprise.' : 'La série est suspendue. Les trajets déjà publiés restent disponibles.'; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de modifier cette série.'; this.updatingId = null; this.changeDetector.markForCheck(); }
        });
    }
    private localDate(offset: number): string {
        const date = new Date(); date.setDate(date.getDate() + offset);
        const year = date.getFullYear(), month = `${date.getMonth() + 1}`.padStart(2, '0'), day = `${date.getDate()}`.padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
}
