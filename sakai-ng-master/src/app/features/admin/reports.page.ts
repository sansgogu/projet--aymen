import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ReportApiService } from '@/app/features/extensions/report-api.service';
import { Report, ReportStatus } from '@/app/features/extensions/report.model';

@Component({
    selector: 'app-admin-reports-page', standalone: true, imports: [CommonModule, DatePipe, FormsModule, ButtonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Gestion des signalements</h1>
            <p class="mb-0 mt-2 text-muted-color">Examine et mets à jour les signalements de trajets et de comptes.</p>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (successMessage) { <p class="mt-3 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ successMessage }}</p> }
            @if (loading) { <p class="mt-6 text-muted-color">Chargement des signalements…</p> }
            @else if (reports.length === 0) { <div class="mt-6 rounded-border border border-surface p-8 text-center text-muted-color"><i class="pi pi-flag text-3xl text-primary"></i><p class="mb-0 mt-3">Aucun signalement pour le moment.</p></div> }
            @else {
                <div class="mt-6 grid grid-cols-12 gap-4">
                    @for (report of reports; track report.id) {
                        <article class="col-span-12 rounded-border border border-surface p-5">
                            <div class="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <h2 class="m-0 text-xl font-semibold">{{ report.reason }}</h2>
                                    <p class="mb-0 mt-2 text-muted-color">{{ report.targetType === 'RIDE' ? 'Trajet' : 'Compte' }} #{{ report.targetId }} · signalé par {{ report.reporterName }} · {{ report.createdAt | date:'medium' }}</p>
                                </div>
                                <span class="rounded-full bg-primary/10 px-3 py-1 text-sm">{{ statusLabel(report.status) }}</span>
                            </div>
                            <p class="mb-0 mt-4">{{ report.details }}</p>
                            <div class="mt-4 grid grid-cols-12 items-end gap-3">
                                <label class="col-span-12 md:col-span-3">État
                                    <select class="mt-2 w-full rounded-border border border-surface p-3" [(ngModel)]="drafts[report.id].status" [name]="'status-' + report.id">
                                        @for (status of statuses; track status.value) { <option [value]="status.value">{{ status.label }}</option> }
                                    </select>
                                </label>
                                <label class="col-span-12 md:col-span-7">Note de modération (facultatif)
                                    <input class="mt-2 w-full rounded-border border border-surface p-3" [(ngModel)]="drafts[report.id].adminNote" [name]="'note-' + report.id" maxlength="1000" placeholder="Décision ou suivi…" />
                                </label>
                                <div class="col-span-12 md:col-span-2"><p-button label="Enregistrer" icon="pi pi-check" [loading]="savingId === report.id" (onClick)="save(report)" styleClass="w-full" /></div>
                            </div>
                        </article>
                    }
                </div>
            }
        </section>
    `
})
export class AdminReportsPage implements OnInit {
    private readonly api = inject(ReportApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    readonly statuses: { value: ReportStatus; label: string }[] = [
        { value: 'OPEN', label: 'En attente' }, { value: 'REVIEWED', label: 'En cours d’examen' },
        { value: 'RESOLVED', label: 'Résolu' }, { value: 'REJECTED', label: 'Rejeté' }
    ];
    reports: Report[] = [];
    drafts: Record<number, { status: ReportStatus; adminNote: string }> = {};
    loading = false;
    savingId: number | null = null;
    errorMessage = '';
    successMessage = '';

    ngOnInit(): void { this.refresh(); }
    statusLabel(status: ReportStatus): string { return this.statuses.find((item) => item.value === status)?.label ?? status; }
    save(report: Report): void {
        const draft = this.drafts[report.id];
        this.savingId = report.id; this.errorMessage = ''; this.successMessage = '';
        this.api.update(report.id, draft.status, draft.adminNote).subscribe({
            next: (updated) => { this.reports = this.reports.map((item) => item.id === updated.id ? updated : item); this.drafts[updated.id] = { status: updated.status, adminNote: updated.adminNote ?? '' }; this.savingId = null; this.successMessage = 'Signalement mis à jour.'; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de mettre à jour ce signalement.'; this.savingId = null; this.changeDetector.markForCheck(); }
        });
    }
    private refresh(): void {
        this.loading = true;
        this.api.all().subscribe({
            next: (reports) => { this.reports = reports; this.drafts = Object.fromEntries(reports.map((report) => [report.id, { status: report.status, adminNote: report.adminNote ?? '' }])); this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les signalements.'; this.loading = false; this.changeDetector.markForCheck(); }
        });
    }
}
