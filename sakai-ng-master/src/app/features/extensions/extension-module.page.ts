import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ExtensionModuleDefinition } from './extension-modules';

@Component({
    selector: 'app-extension-module-page',
    standalone: true,
    template: `
        <section class="card">
            <div class="flex items-start gap-4">
                <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <i [class]="module.icon + ' text-xl text-primary'"></i>
                </div>
                <div>
                    <h1 class="m-0 text-3xl font-semibold">{{ module.title }}</h1>
                    <p class="mb-0 mt-2 text-muted-color">{{ module.description }}</p>
                </div>
            </div>

            <h2 class="mb-3 mt-8 text-xl font-semibold">Fonctionnalités prévues</h2>
            <ul class="m-0 grid list-none grid-cols-12 gap-4 p-0">
                @for (feature of module.features; track feature) {
                    <li class="col-span-12 rounded-border border border-surface p-4 sm:col-span-6">
                        <i class="pi pi-check-circle mr-2 text-primary"></i>{{ feature }}
                    </li>
                }
            </ul>

            <div class="mt-8 rounded-border bg-surface-100 p-4 dark:bg-surface-800">
                <h2 class="mb-2 mt-0 text-lg font-semibold">Étape d’intégration</h2>
                <p class="m-0 text-muted-color">{{ module.integration }}</p>
            </div>
        </section>
    `
})
export class ExtensionModulePage {
    private readonly route = inject(ActivatedRoute);
    readonly module = this.route.snapshot.data['module'] as ExtensionModuleDefinition;
}
