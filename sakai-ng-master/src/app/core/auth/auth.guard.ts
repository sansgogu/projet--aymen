import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthSessionService } from './auth-session.service';

export const authGuard: CanActivateFn = () => {
    const auth = inject(AuthSessionService);
    return auth.isAuthenticated() || inject(Router).parseUrl('/auth/login');
};
