import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';
import { RoleService } from '@/app/core/auth/role.service';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        @for (item of model; track item.label) {
            <li app-menuitem [item]="item" [root]="true"></li>
        }
    </ul>`
})
export class AppMenu {
    private readonly roleService = inject(RoleService);

    get model(): MenuItem[] {
        const common: MenuItem[] = [
            { label: 'Tableau de bord', icon: 'pi pi-fw pi-home', routerLink: ['/'] },
            { label: 'Notifications', icon: 'pi pi-fw pi-bell', routerLink: ['/notifications'] },
            { label: 'Sécurité', icon: 'pi pi-fw pi-shield', routerLink: ['/securite'] },
            { label: 'Mon profil', icon: 'pi pi-fw pi-user', routerLink: ['/profil'] }
        ];
        const role = this.roleService.role();
        const roleItems: MenuItem[] = role === 'ADMINISTRATEUR'
            ? [
                { label: 'Utilisateurs', icon: 'pi pi-fw pi-users', routerLink: ['/admin/utilisateurs'] },
                { label: 'Signalements', icon: 'pi pi-fw pi-flag', routerLink: ['/admin/signalements'] },
                { label: 'Campus', icon: 'pi pi-fw pi-building', routerLink: ['/admin/campus'] },
                { label: 'Statistiques', icon: 'pi pi-fw pi-chart-bar', routerLink: ['/statistiques'] }
            ]
            : role === 'CONDUCTEUR'
                ? [
                    { label: 'Mes trajets', icon: 'pi pi-fw pi-car', routerLink: ['/trajets'] },
                    { label: 'Demandes reçues', icon: 'pi pi-fw pi-inbox', routerLink: ['/reservations'] },
                    { label: 'Trajets réguliers', icon: 'pi pi-fw pi-calendar-plus', routerLink: ['/trajets-reguliers'] },
                    { label: 'Mes véhicules', icon: 'pi pi-fw pi-car', routerLink: ['/vehicules'] },
                    { label: 'Messagerie', icon: 'pi pi-fw pi-comments', routerLink: ['/messages'] },
                    { label: 'Carte et itinéraires', icon: 'pi pi-fw pi-map', routerLink: ['/carte'] },
                    { label: 'Évaluations', icon: 'pi pi-fw pi-star', routerLink: ['/avis'] },
                    { label: 'Partage des frais', icon: 'pi pi-fw pi-wallet', routerLink: ['/paiements'] },
                    { label: 'Statistiques', icon: 'pi pi-fw pi-chart-bar', routerLink: ['/statistiques'] }
                ]
                : [
                    { label: 'Rechercher un trajet', icon: 'pi pi-fw pi-search', routerLink: ['/trajets'] },
                    { label: 'Mes réservations', icon: 'pi pi-fw pi-ticket', routerLink: ['/reservations'] },
                    { label: 'Favoris et alertes', icon: 'pi pi-fw pi-heart', routerLink: ['/favoris'] },
                    { label: 'Messagerie', icon: 'pi pi-fw pi-comments', routerLink: ['/messages'] },
                    { label: 'Carte et itinéraires', icon: 'pi pi-fw pi-map', routerLink: ['/carte'] },
                    { label: 'Évaluations', icon: 'pi pi-fw pi-star', routerLink: ['/avis'] },
                    { label: 'Partage des frais', icon: 'pi pi-fw pi-wallet', routerLink: ['/paiements'] }
                ];

        return [{ label: 'Covoit’Campus', items: [...common, ...roleItems] }];
    }
}
