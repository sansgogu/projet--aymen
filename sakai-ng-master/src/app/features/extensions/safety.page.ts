import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ReportApiService } from './report-api.service';
import { Report, ReportTargetType } from './report.model';

@Component({
    selector: 'app-safety-page', standalone: true, imports: [CommonModule, DatePipe, FormsModule, ButtonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Sécurité et signalements</h1>
            <p class="mb-0 mt-2 text-muted-color">Signale un compte ou un trajet qui pose problème. L’équipe de modération examinera ta demande.</p>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (successMessage) { <p class="mt-3 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ successMessage }}</p> }
            <form (ngSubmit)="submit()" #reportForm="ngForm" class="mt-6 grid grid-cols-12 items-end gap-4 rounded-border border border-surface p-5">
                <h2 class="col-span-12 m-0 text-xl font-semibold">Nouveau signalement</h2>
                <label class="col-span-12 md:col-span-4">Que souhaites-tu signaler ?
                    <select class="mt-2 w-full rounded-border border border-surface p-3" name="targetType" [(ngModel)]="targetType" required>
                        <option value="RIDE">Un trajet</option><option value="USER">Un compte utilisateur</option>
                    </select>
                </label>
                <label class="col-span-12 md:col-span-3">Identifiant du {{ targetType === 'RIDE' ? 'trajet' : 'compte' }}
                    <input class="mt-2 w-full rounded-border border border-surface p-3" type="number" name="targetId" [(ngModel)]="targetId" required min="1" placeholder="Ex. 12" />
                </label>
                <label class="col-span-12 md:col-span-5">Motif
                    <select class="mt-2 w-full rounded-border border border-surface p-3" name="reason" [(ngModel)]="reason" required>
                        <option value="">Sélectionner un motif</option><option>Comportement inapproprié</option><option>Informations trompeuses</option><option>Problème de sécurité</option><option>Contenu abusif</option><option>Autre</option>
                    </select>
                </label>
                <label class="col-span-12">Description des faits
                    <textarea class="mt-2 w-full rounded-border border border-surface p-3" name="details" [(ngModel)]="details" required maxlength="2000" rows="4" placeholder="Explique brièvement le problème…"></textarea>
                </label>
                <div class="col-span-12"><p-button type="submit" label="Envoyer le signalement" icon="pi pi-flag" [loading]="saving" [disabled]="reportForm.invalid || saving" /></div>
            </form>
            <h2 class="mb-4 mt-8 text-xl font-semibold">Mes signalements</h2>
            @if (loading) { <p class="text-muted-color">Chargement…</p> }
            @else if (reports.length === 0) { <div class="rounded-border border border-surface p-6 text-center text-muted-color">Tu n’as pas encore envoyé de signalement.</div> }
            @else {
                <div class="grid grid-cols-12 gap-4">
                    @for (report of reports; track report.id) {
                        <article class="col-span-12 rounded-border border border-surface p-5 md:col-span-6">
                            <div class="flex items-start justify-between gap-3"><strong>{{ report.reason }}</strong><span class="rounded-full bg-primary/10 px-3 py-1 text-sm">{{ statusLabel(report.status) }}</span></div>
                            <p class="mb-1 mt-3 text-muted-color">{{ report.targetType === 'RIDE' ? 'Trajet' : 'Compte' }} #{{ report.targetId }} · {{ report.createdAt | date:'medium' }}</p>
                            <p class="mb-0">{{ report.details }}</p>
                            @if (report.adminNote) { <p class="mb-0 mt-3 text-muted-color">Réponse de la modération : {{ report.adminNote }}</p> }
                        </article>
                    }
                </div>
            }
        </section>
    `
})
export class SafetyPage implements OnInit {
    private readonly api = inject(ReportApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    reports: Report[] = [];
    targetType: ReportTargetType = 'RIDE';
    targetId: number | null = null;
    reason = '';
    details = '';
    loading = false;
    saving = false;
    errorMessage = '';
    successMessage = '';

    ngOnInit(): void { this.refresh(); }
    statusLabel(status: Report['status']): string { return { OPEN: 'En attente', REVIEWED: 'En cours d’examen', RESOLVED: 'Résolu', REJECTED: 'Rejeté' }[status]; }
    submit(): void {
        if (this.saving || !this.targetId) return;
        this.saving = true; this.errorMessage = ''; this.successMessage = '';
        this.api.create({ targetType: this.targetType, targetId: Number(this.targetId), reason: this.reason, details: this.details }).subscribe({
            next: (report) => { this.reports = [report, ...this.reports]; this.targetId = null; this.reason = ''; this.details = ''; this.saving = false; this.successMessage = 'Signalement transmis à la modération.'; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible d’envoyer le signalement.'; this.saving = false; this.changeDetector.markForCheck(); }
        });
    }
    private refresh(): void {
        this.loading = true;
        this.api.mine().subscribe({
            next: (reports) => { this.reports = reports; this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les signalements.'; this.loading = false; this.changeDetector.markForCheck(); }
        });
    }
}
