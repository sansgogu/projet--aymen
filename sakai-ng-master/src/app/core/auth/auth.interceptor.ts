import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthSessionService } from './auth-session.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
    const auth = inject(AuthSessionService);
    const token = auth.accessToken();
    const isAuthenticationRequest = request.url.includes('/api/auth/signin') || request.url.includes('/api/auth/signup');
    const authorizedRequest = token && request.url.startsWith('/api/')
        ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
        : request;

    return next(authorizedRequest).pipe(catchError((error) => {
        if (error.status === 401 && !isAuthenticationRequest && auth.isAuthenticated()) auth.logout();
        return throwError(() => error);
    }));
};
