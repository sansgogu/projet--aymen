import { Routes } from '@angular/router';
import { Access } from './access';
import { Login } from './login';
import { Signup } from './signup';
import { Error } from './error';
export default [
    { path: 'access', component: Access },
    { path: 'error', component: Error },
    { path: 'login', component: Login, title: 'Connexion | Covoit’Campus' },
    { path: 'signup', component: Signup, title: 'Inscription | Covoit’Campus' },
    { path: '', pathMatch: 'full', redirectTo: 'login' }
] as Routes;
