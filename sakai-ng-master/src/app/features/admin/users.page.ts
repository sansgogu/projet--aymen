import { CommonModule, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { AuthSessionService } from '@/app/core/auth/auth-session.service';
import { CreateManagedUser, ManagedUser, UserRole } from './user.model';
import { UserApiService } from './user-api.service';

@Component({
    selector: 'app-admin-users-page', standalone: true, imports: [CommonModule, DatePipe, FormsModule, ButtonModule],
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Gestion des utilisateurs</h1>
            <p class="mb-0 mt-2 text-muted-color">Consulte les comptes, crée des membres et gère leurs rôles.</p>
            @if (errorMessage) { <p class="mt-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
            @if (successMessage) { <p class="mt-3 rounded-border bg-green-50 p-3 text-green-700" role="status">{{ successMessage }}</p> }
            <form (ngSubmit)="create()" #userForm="ngForm" class="mt-6 grid grid-cols-12 items-end gap-4 rounded-border border border-surface p-5">
                <h2 class="col-span-12 m-0 text-xl font-semibold">Créer un compte membre</h2>
                <label class="col-span-12 md:col-span-4">Nom complet
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="fullName" [(ngModel)]="draft.fullName" required maxlength="100" />
                </label>
                <label class="col-span-12 md:col-span-4">Adresse e-mail
                    <input class="mt-2 w-full rounded-border border border-surface p-3" type="email" name="email" [(ngModel)]="draft.email" required maxlength="180" />
                </label>
                <label class="col-span-12 md:col-span-4">Établissement
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="institution" [(ngModel)]="draft.institution" required maxlength="120" />
                </label>
                <label class="col-span-12 md:col-span-4">Mot de passe temporaire (8 caractères minimum)
                    <input class="mt-2 w-full rounded-border border border-surface p-3" type="password" name="password" [(ngModel)]="draft.password" required minlength="8" maxlength="72" />
                </label>
                <label class="col-span-12 md:col-span-4">Téléphone (facultatif)
                    <input class="mt-2 w-full rounded-border border border-surface p-3" name="phone" [(ngModel)]="phoneInput" maxlength="30" />
                </label>
                <label class="col-span-12 md:col-span-2">Rôle
                    <select class="mt-2 w-full rounded-border border border-surface p-3" name="role" [(ngModel)]="draft.role"><option value="PASSAGER">Passager</option><option value="CONDUCTEUR">Conducteur</option></select>
                </label>
                <div class="col-span-12 md:col-span-2"><p-button type="submit" label="Créer le compte" icon="pi pi-user-plus" [loading]="creating" [disabled]="userForm.invalid || creating" styleClass="w-full" /></div>
            </form>
            <h2 class="mb-4 mt-8 text-xl font-semibold">Comptes enregistrés · {{ users.length }}</h2>
            @if (loading) { <p class="text-muted-color">Chargement des utilisateurs…</p> }
            @else if (users.length === 0) { <div class="rounded-border border border-surface p-7 text-center text-muted-color">Aucun compte trouvé.</div> }
            @else {
                <div class="grid grid-cols-12 gap-4">
                    @for (user of users; track user.id) {
                        <article class="col-span-12 rounded-border border border-surface p-5 xl:col-span-6">
                            <div class="flex flex-wrap items-start justify-between gap-4">
                                <div><h3 class="m-0 text-lg font-semibold">{{ user.fullName }}</h3><p class="mb-1 mt-2 text-muted-color">{{ user.email }}</p><p class="mb-1 text-muted-color">{{ user.institution }}{{ user.phone ? ' · ' + user.phone : '' }}</p><small class="text-muted-color">Inscrit le {{ user.createdAt | date:'mediumDate' }}</small></div>
                                <span class="rounded-full bg-primary/10 px-3 py-1 text-sm">{{ roleLabel(user.role) }}</span>
                            </div>
                            <div class="mt-4 flex flex-wrap items-end gap-3">
                                <label>Modifier le rôle
                                    <select class="mt-2 rounded-border border border-surface p-3" [name]="'role-' + user.id" [(ngModel)]="roleDrafts[user.id]" [disabled]="user.id === currentUserId">
                                        @for (role of roles; track role.value) { <option [value]="role.value">{{ role.label }}</option> }
                                    </select>
                                </label>
                                <p-button label="Enregistrer le rôle" icon="pi pi-check" severity="secondary" [loading]="savingId === user.id" [disabled]="user.id === currentUserId || roleDrafts[user.id] === user.role" (onClick)="saveRole(user)" />
                                @if (user.id === currentUserId) { <small class="text-muted-color">Tu ne peux pas modifier ton propre rôle.</small> }
                            </div>
                        </article>
                    }
                </div>
            }
        </section>
    `
})
export class AdminUsersPage implements OnInit {
    private readonly api = inject(UserApiService);
    private readonly auth = inject(AuthSessionService);
    private readonly changeDetector = inject(ChangeDetectorRef);
    readonly currentUserId = this.auth.user()?.id;
    readonly roles: { value: UserRole; label: string }[] = [
        { value: 'PASSAGER', label: 'Passager' }, { value: 'CONDUCTEUR', label: 'Conducteur' }, { value: 'ADMINISTRATEUR', label: 'Administrateur' }
    ];
    users: ManagedUser[] = [];
    roleDrafts: Record<number, UserRole> = {};
    draft: CreateManagedUser = { fullName: '', email: '', password: '', phone: null, institution: '', role: 'PASSAGER' };
    phoneInput = '';
    loading = false;
    creating = false;
    savingId: number | null = null;
    errorMessage = '';
    successMessage = '';

    ngOnInit(): void { this.refresh(); }
    roleLabel(role: UserRole): string { return this.roles.find((item) => item.value === role)?.label ?? role; }
    create(): void {
        if (this.creating) return;
        this.creating = true; this.errorMessage = ''; this.successMessage = '';
        this.api.create({ ...this.draft, email: this.draft.email.trim(), phone: this.phoneInput.trim() || null }).subscribe({
            next: (user) => { this.users = [user, ...this.users]; this.roleDrafts[user.id] = user.role; this.draft = { fullName: '', email: '', password: '', phone: null, institution: '', role: 'PASSAGER' }; this.phoneInput = ''; this.creating = false; this.successMessage = 'Compte créé.'; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de créer ce compte.'; this.creating = false; this.changeDetector.markForCheck(); }
        });
    }
    saveRole(user: ManagedUser): void {
        this.savingId = user.id; this.errorMessage = ''; this.successMessage = '';
        this.api.updateRole(user.id, this.roleDrafts[user.id]).subscribe({
            next: (updated) => { this.users = this.users.map((item) => item.id === updated.id ? updated : item); this.roleDrafts[updated.id] = updated.role; this.savingId = null; this.successMessage = `Rôle de ${updated.fullName} mis à jour.`; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de modifier le rôle.'; this.roleDrafts[user.id] = user.role; this.savingId = null; this.changeDetector.markForCheck(); }
        });
    }
    private refresh(): void {
        this.loading = true;
        this.api.all().subscribe({
            next: (users) => { this.users = users; this.roleDrafts = Object.fromEntries(users.map((user) => [user.id, user.role])); this.loading = false; this.changeDetector.markForCheck(); },
            error: (error) => { this.errorMessage = error?.error?.detail ?? 'Impossible de charger les utilisateurs.'; this.loading = false; this.changeDetector.markForCheck(); }
        });
    }
}
