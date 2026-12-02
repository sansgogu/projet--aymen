import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { AuthSessionService } from '@/app/core/auth/auth-session.service';
import { AppFloatingConfigurator } from '../../layout/component/app.floatingconfigurator';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [FormsModule, RouterLink, ButtonModule, InputTextModule, PasswordModule, AppFloatingConfigurator],
    template: `
        <app-floating-configurator />
        <main class="flex min-h-screen items-center justify-center bg-surface-50 px-4 py-10 dark:bg-surface-950">
            <section class="card w-full max-w-lg p-8 sm:p-10">
                <a routerLink="/auth/login" class="mb-8 flex items-center justify-center gap-3 text-primary no-underline">
                    <i class="pi pi-car text-3xl"></i><span class="text-xl font-semibold">Covoit’Campus</span>
                </a>
                <h1 class="mb-2 text-center text-3xl font-semibold">Content de vous revoir</h1>
                <p class="mb-8 text-center text-muted-color">Connectez-vous pour organiser vos trajets.</p>

                @if (errorMessage) {
                    <p class="mb-5 rounded-border bg-red-50 p-3 text-red-700" role="alert">{{ errorMessage }}</p>
                }
                <form (ngSubmit)="submit()" #loginForm="ngForm" class="flex flex-col gap-5">
                    <label for="email" class="font-medium">Adresse e-mail</label>
                    <input pInputText id="email" name="email" type="email" autocomplete="email" [(ngModel)]="email" required email />
                    <label for="password" class="font-medium">Mot de passe</label>
                    <p-password inputId="password" name="password" autocomplete="current-password" [(ngModel)]="password" [feedback]="false" [toggleMask]="true" [fluid]="true" required />
                    <p-button type="submit" label="Se connecter" icon="pi pi-sign-in" [loading]="loading" [disabled]="loginForm.invalid || loading" styleClass="w-full" />
                </form>
                <p class="mt-7 text-center text-muted-color">Pas encore de compte ? <a routerLink="/auth/signup" class="font-semibold text-primary">Créer un compte</a></p>
            </section>
        </main>
    `
})
export class Login {
    email = '';
    password = '';
    loading = false;
    errorMessage = '';

    constructor(private readonly auth: AuthSessionService, private readonly router: Router, private readonly changeDetector: ChangeDetectorRef) {}

    submit(): void {
        if (this.loading) return;
        this.loading = true;
        this.errorMessage = '';
        this.auth.signIn(this.email.trim(), this.password).subscribe({
            next: () => { this.loading = false; this.changeDetector.markForCheck(); void this.router.navigateByUrl('/'); },
            error: (error) => {
                this.loading = false;
                this.errorMessage = error?.error?.detail ?? 'Connexion impossible. Vérifiez vos identifiants et réessayez.';
                this.changeDetector.markForCheck();
            }
        });
    }
}
