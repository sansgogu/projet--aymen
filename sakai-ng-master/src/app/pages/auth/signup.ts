import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { AuthSessionService, AppRole } from '@/app/core/auth/auth-session.service';
import { AppFloatingConfigurator } from '../../layout/component/app.floatingconfigurator';

@Component({
    selector: 'app-signup',
    standalone: true,
    imports: [FormsModule, RouterLink, ButtonModule, InputTextModule, PasswordModule, AppFloatingConfigurator],
    template: `
        <app-floating-configurator />
        <main class="flex min-h-screen items-center justify-center bg-surface-50 px-4 py-10 dark:bg-surface-950">
            <section class="card w-full max-w-xl p-8 sm:p-10">
                <a routerLink="/auth/login" class="mb-7 flex items-center justify-center gap-3 text-primary no-underline">
                    <i class="pi pi-car text-3xl"></i><span class="text-xl font-semibold">Covoit’Campus</span>
                </a>
                <h1 class="mb-2 text-center text-3xl font-semibold">Créer un compte</h1>
                <p class="mb-7 text-center text-muted-color">Rejoignez la communauté de covoiturage du campus.</p>
                @if (errorMessage) { <p class="mb-4 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p> }
                <form (ngSubmit)="submit()" #signupForm="ngForm" class="grid grid-cols-12 gap-4">
                    <label class="col-span-12 font-medium" for="fullName">Nom complet</label>
                    <input class="col-span-12" pInputText id="fullName" name="fullName" [(ngModel)]="fullName" autocomplete="name" required maxlength="100" />
                    <label class="col-span-12 font-medium" for="signupEmail">Adresse e-mail</label>
                    <input class="col-span-12" pInputText id="signupEmail" name="email" type="email" [(ngModel)]="email" autocomplete="email" required email maxlength="180" />
                    <label class="col-span-12 font-medium" for="institution">Établissement</label>
                    <input class="col-span-12" pInputText id="institution" name="institution" [(ngModel)]="institution" required maxlength="120" />
                    <label class="col-span-12 font-medium" for="phone">Téléphone <span class="font-normal text-muted-color">(facultatif)</span></label>
                    <input class="col-span-12" pInputText id="phone" name="phone" type="tel" [(ngModel)]="phone" autocomplete="tel" maxlength="30" />
                    <label class="col-span-12 font-medium" for="role">Je souhaite rejoindre comme</label>
                    <select class="col-span-12 rounded-border border border-surface bg-transparent p-3" id="role" name="role" [(ngModel)]="role">
                        <option value="PASSAGER">Passager</option><option value="CONDUCTEUR">Conducteur</option>
                    </select>
                    <label class="col-span-12 font-medium" for="signupPassword">Mot de passe</label>
                    <p-password class="col-span-12" inputId="signupPassword" name="password" [(ngModel)]="password" autocomplete="new-password" [toggleMask]="true" [fluid]="true" [feedback]="true" required [minlength]="8" />
                    <label class="col-span-12 font-medium" for="confirmPassword">Confirmer le mot de passe</label>
                    <p-password class="col-span-12" inputId="confirmPassword" name="confirmPassword" [(ngModel)]="confirmPassword" autocomplete="new-password" [toggleMask]="true" [fluid]="true" [feedback]="false" required />
                    @if (confirmPassword && !passwordsMatch) { <p class="col-span-12 m-0 text-red-600" role="alert">Les mots de passe ne correspondent pas.</p> }
                    <p-button class="col-span-12 mt-2" type="submit" label="Créer mon compte" icon="pi pi-user-plus" [loading]="loading" [disabled]="signupForm.invalid || loading || !passwordsMatch" styleClass="w-full" />
                </form>
                <p class="mt-6 text-center text-muted-color">Déjà inscrit ? <a routerLink="/auth/login" class="font-semibold text-primary">Se connecter</a></p>
            </section>
        </main>
    `
})
export class Signup {
    fullName = '';
    email = '';
    institution = '';
    phone = '';
    role: Exclude<AppRole, 'ADMINISTRATEUR'> = 'PASSAGER';
    password = '';
    confirmPassword = '';
    get passwordsMatch(): boolean { return this.password === this.confirmPassword; }
    loading = false;
    errorMessage = '';

    constructor(private readonly auth: AuthSessionService, private readonly router: Router, private readonly changeDetector: ChangeDetectorRef) {}

    submit(): void {
        if (this.loading || !this.passwordsMatch) return;
        this.loading = true;
        this.errorMessage = '';
        this.auth.signUp({ fullName: this.fullName.trim(), email: this.email.trim(), institution: this.institution.trim(), phone: this.phone.trim() || undefined, role: this.role, password: this.password }).subscribe({
            next: () => { this.loading = false; this.changeDetector.markForCheck(); void this.router.navigateByUrl('/'); },
            error: (error) => {
                this.loading = false;
                this.errorMessage = error?.error?.detail ?? 'Création du compte impossible. Vérifiez les informations saisies.';
                this.changeDetector.markForCheck();
            }
        });
    }
}
