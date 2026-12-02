import { Component } from '@angular/core';

@Component({
    selector: 'app-profile-page',
    standalone: true,
    template: `
        <section class="card">
            <h1 class="m-0 text-3xl font-semibold">Mon profil</h1>
            <p class="mt-2 text-muted-color">Gérez vos informations et votre établissement.</p>
            <div class="rounded-border border border-surface p-8 text-center">
                <i class="pi pi-user text-3xl text-primary"></i>
                <p class="mb-0 mt-3 text-muted-color">Les informations de votre compte apparaîtront ici.</p>
            </div>
        </section>
    `
})
export class ProfilePage {}
