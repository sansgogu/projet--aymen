import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { RidesPage } from './app/features/rides/rides.page';
import { BookingsPage } from './app/features/bookings/bookings.page';
import { ProfilePage } from './app/features/profile/profile.page';
import { AdminUsersPage } from './app/features/admin/users.page';
import { AdminReportsPage } from './app/features/admin/reports.page';
import { NotificationsPage } from './app/features/extensions/notifications.page';
import { ChatPage } from './app/features/extensions/chat.page';
import { VehiclesPage } from './app/features/extensions/vehicles.page';
import { ReviewsPage } from './app/features/extensions/reviews.page';
import { StatisticsPage } from './app/features/extensions/statistics.page';
import { FavoritesPage } from './app/features/extensions/favorites.page';
import { RecurringRidesPage } from './app/features/extensions/recurring-rides.page';
import { MapRoutesPage } from './app/features/extensions/map-routes.page';
import { SafetyPage } from './app/features/extensions/safety.page';
import { CostSharingPage } from './app/features/extensions/cost-sharing.page';
import { CampusesPage } from './app/features/admin/campuses.page';
import { ExtensionModulePage } from './app/features/extensions/extension-module.page';
import { extensionModules } from './app/features/extensions/extension-modules';
import { roleGuard } from './app/core/auth/role.guard';
import { authGuard } from './app/core/auth/auth.guard';
import { Notfound } from './app/pages/notfound/notfound';

const passengerDriverRoles = ['PASSAGER', 'CONDUCTEUR'];
const allRoles = ['PASSAGER', 'CONDUCTEUR', 'ADMINISTRATEUR'];

export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        canActivate: [authGuard],
        children: [
            { path: '', component: Dashboard, title: 'Tableau de bord | Covoit’Campus' },
            {
                path: 'trajets', component: RidesPage, canActivate: [roleGuard],
                data: { roles: passengerDriverRoles }, title: 'Trajets | Covoit’Campus'
            },
            {
                path: 'reservations', component: BookingsPage, canActivate: [roleGuard],
                data: { roles: passengerDriverRoles }, title: 'Réservations | Covoit’Campus'
            },
            { path: 'profil', component: ProfilePage, title: 'Mon profil | Covoit’Campus' },
            {
                path: 'messages', component: ChatPage, canActivate: [roleGuard],
                data: { roles: passengerDriverRoles }, title: 'Messagerie | Covoit’Campus'
            },
            {
                path: 'notifications', component: NotificationsPage, canActivate: [roleGuard],
                data: { roles: allRoles }, title: 'Notifications | Covoit’Campus'
            },
            {
                path: 'carte', component: MapRoutesPage, canActivate: [roleGuard],
                data: { roles: passengerDriverRoles }, title: 'Carte | Covoit’Campus'
            },
            {
                path: 'avis', component: ReviewsPage, canActivate: [roleGuard],
                data: { roles: passengerDriverRoles }, title: 'Évaluations | Covoit’Campus'
            },
            {
                path: 'securite', component: SafetyPage, canActivate: [roleGuard],
                data: { roles: passengerDriverRoles }, title: 'Sécurité | Covoit’Campus'
            },
            {
                path: 'paiements', component: CostSharingPage, canActivate: [roleGuard],
                data: { roles: passengerDriverRoles }, title: 'Partage des frais | Covoit’Campus'
            },
            {
                path: 'favoris', component: FavoritesPage, canActivate: [roleGuard],
                data: { roles: ['PASSAGER'] }, title: 'Favoris | Covoit’Campus'
            },
            {
                path: 'vehicules', component: VehiclesPage, canActivate: [roleGuard],
                data: { roles: ['CONDUCTEUR'] }, title: 'Mes véhicules | Covoit’Campus'
            },
            {
                path: 'trajets-reguliers', component: RecurringRidesPage, canActivate: [roleGuard],
                data: { roles: ['CONDUCTEUR'] }, title: 'Trajets réguliers | Covoit’Campus'
            },
            {
                path: 'statistiques', component: StatisticsPage, canActivate: [roleGuard],
                data: { roles: ['CONDUCTEUR', 'ADMINISTRATEUR'] }, title: 'Statistiques | Covoit’Campus'
            },
            {
                path: 'admin/utilisateurs', component: AdminUsersPage, canActivate: [roleGuard],
                data: { roles: ['ADMINISTRATEUR'] }, title: 'Utilisateurs | Covoit’Campus'
            },
            {
                path: 'admin/signalements', component: AdminReportsPage, canActivate: [roleGuard],
                data: { roles: ['ADMINISTRATEUR'] }, title: 'Signalements | Covoit’Campus'
            },
            {
                path: 'admin/campus', component: CampusesPage, canActivate: [roleGuard],
                data: { roles: ['ADMINISTRATEUR'] }, title: 'Campus | Covoit’Campus'
            }
        ]
    },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    { path: 'notfound', component: Notfound },
    { path: '**', redirectTo: '/notfound' }
];
