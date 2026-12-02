import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { AuthSessionService } from '@/app/core/auth/auth-session.service';
import { StatisticsApiService } from './statistics-api.service';
import { AdminStatistics, DriverStatistics } from './statistics.model';

@Component({
    selector: 'app-statistics-page',
    standalone: true,
    imports: [CommonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Statistiques</h1>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (loading) {
                <p class="mt-6 text-muted-color">Calcul des statistiques…</p>
            } @else if (auth.role() === 'ADMINISTRATEUR' && admin) {
                <p class="mb-0 mt-2 text-muted-color">Vue globale de l’activité Covoit’Campus.</p>
                <div class="mt-6 grid grid-cols-12 gap-4">
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: admin.totalUsers, label: 'Utilisateurs', icon: 'pi pi-users' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: admin.passengers, label: 'Passagers', icon: 'pi pi-user' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: admin.drivers, label: 'Conducteurs', icon: 'pi pi-car' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: admin.totalRides, label: 'Trajets publiés', icon: 'pi pi-map-marker' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: admin.activeRides, label: 'Trajets actifs', icon: 'pi pi-clock' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: admin.completedRides, label: 'Trajets terminés', icon: 'pi pi-check-circle' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: admin.totalBookings, label: 'Réservations', icon: 'pi pi-ticket' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: admin.acceptedBookings, label: 'Réservations acceptées', icon: 'pi pi-check' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: admin.totalReviews, label: 'Évaluations', icon: 'pi pi-star' }" />
                </div>
            } @else if (driver) {
                <p class="mb-0 mt-2 text-muted-color">Bilan de ton activité de conducteur.</p>
                <div class="mt-6 grid grid-cols-12 gap-4">
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: driver.totalRides, label: 'Trajets publiés', icon: 'pi pi-map-marker' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: driver.activeRides, label: 'Trajets actifs', icon: 'pi pi-clock' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: driver.completedRides, label: 'Trajets terminés', icon: 'pi pi-check-circle' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: driver.acceptedBookings, label: 'Réservations acceptées', icon: 'pi pi-ticket' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: driver.seatsShared, label: 'Places partagées', icon: 'pi pi-users' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: driver.receivedReviews, label: 'Avis reçus', icon: 'pi pi-star' }" />
                    <ng-container *ngTemplateOutlet="metric; context: { $implicit: driver.averageRating === null ? '—' : (driver.averageRating | number:'1.1-1') + ' / 5', label: 'Note moyenne', icon: 'pi pi-star-fill' }" />
                </div>
            }
        </section>

        <ng-template #metric let-value let-label="label" let-icon="icon">
            <article class="col-span-12 rounded-border border border-surface p-5 sm:col-span-6 xl:col-span-4">
                <div class="flex items-center justify-between"><span class="text-muted-color">{{ label }}</span><i [class]="icon + ' text-xl text-primary'"></i></div>
                <p class="mb-0 mt-4 text-3xl font-semibold">{{ value }}</p>
            </article>
        </ng-template>
    `
})
export class StatisticsPage implements OnInit {
    readonly auth = inject(AuthSessionService);
    private readonly api = inject(StatisticsApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    driver: DriverStatistics | null = null;
    admin: AdminStatistics | null = null;
    loading = false;
    errorMessage = '';

    ngOnInit(): void {
        this.loading = true;
        if (this.auth.role() === 'ADMINISTRATEUR') {
            this.api.admin().subscribe({
                next: (result) => { this.admin = result; this.loading = false; this.changeDetector.markForCheck(); },
                error: (error) => this.fail(error)
            });
        } else {
            this.api.driver().subscribe({
                next: (result) => { this.driver = result; this.loading = false; this.changeDetector.markForCheck(); },
                error: (error) => this.fail(error)
            });
        }
    }

    private fail(error: any): void {
        this.errorMessage = error?.error?.detail ?? 'Impossible de charger les statistiques.';
        this.loading = false;
        this.changeDetector.markForCheck();
    }
}
