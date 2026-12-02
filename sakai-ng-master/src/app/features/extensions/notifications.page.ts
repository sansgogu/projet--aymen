import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { NotificationApiService } from './notification-api.service';
import { AppNotification } from './notification.model';

@Component({
    selector: 'app-notifications-page',
    standalone: true,
    imports: [CommonModule, DatePipe, ButtonModule],
    template: `
        <section class="card">
            <div class="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 class="m-0 text-3xl font-semibold">Notifications</h1>
                    <p class="mb-0 mt-2 text-muted-color">Retrouve ici les mises à jour de tes réservations.</p>
                </div>
                <span class="rounded-full bg-primary/10 px-3 py-2 text-primary">{{ unreadCount }} non lue(s)</span>
            </div>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (loading) {
                <p class="mt-6 text-muted-color">Chargement des notifications…</p>
            } @else if (notifications.length === 0) {
                <div class="mt-6 rounded-border border border-surface p-8 text-center">
                    <i class="pi pi-bell text-3xl text-primary"></i>
                    <p class="mb-0 mt-3 text-muted-color">Tu n’as pas encore de notification.</p>
                </div>
            } @else {
                <div class="mt-6 grid grid-cols-12 gap-3">
                    @for (notification of notifications; track notification.id) {
                        <article class="col-span-12 flex flex-wrap items-center justify-between gap-4 rounded-border border border-surface p-4" [class.bg-primary/5]="!notification.readAt">
                            <div class="flex min-w-0 items-start gap-3">
                                <i [class]="(notification.readAt ? 'pi pi-check-circle text-muted-color' : 'pi pi-bell text-primary') + ' mt-1'"></i>
                                <div>
                                    <h2 class="m-0 text-base font-semibold">{{ notification.title }}</h2>
                                    <p class="mb-1 mt-1 text-color">{{ notification.message }}</p>
                                    <small class="text-muted-color">{{ notification.createdAt | date:'medium' }}</small>
                                </div>
                            </div>
                            @if (!notification.readAt) {
                                <p-button label="Marquer comme lue" icon="pi pi-check" severity="secondary" [loading]="busyId === notification.id" (onClick)="markRead(notification)" />
                            }
                        </article>
                    }
                </div>
            }
        </section>
    `
})
export class NotificationsPage implements OnInit {
    private readonly api = inject(NotificationApiService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    notifications: AppNotification[] = [];
    unreadCount = 0;
    loading = false;
    busyId: number | null = null;
    errorMessage = '';

    ngOnInit(): void { this.refresh(); }

    refresh(): void {
        this.loading = true;
        this.api.list().subscribe({
            next: (items) => {
                this.notifications = items;
                this.unreadCount = items.filter((item) => !item.readAt).length;
                this.loading = false;
                this.changeDetector.markForCheck();
            },
            error: (error) => {
                this.errorMessage = error?.error?.detail ?? 'Impossible de charger les notifications.';
                this.loading = false;
                this.changeDetector.markForCheck();
            }
        });
    }

    markRead(notification: AppNotification): void {
        this.busyId = notification.id;
        this.api.markRead(notification.id).subscribe({
            next: (updated) => {
                this.notifications = this.notifications.map((item) => item.id === updated.id ? updated : item);
                this.unreadCount = Math.max(0, this.unreadCount - 1);
                this.busyId = null;
                this.changeDetector.markForCheck();
            },
            error: (error) => {
                this.errorMessage = error?.error?.detail ?? 'Impossible de modifier cette notification.';
                this.busyId = null;
                this.changeDetector.markForCheck();
            }
        });
    }
}
