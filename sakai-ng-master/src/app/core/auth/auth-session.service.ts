import { HttpClient } from '@angular/common/http';
import { computed, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

export type AppRole = 'PASSAGER' | 'CONDUCTEUR' | 'ADMINISTRATEUR';
export interface AuthUser { id: number; fullName: string; email: string; phone: string | null; institution: string; role: AppRole; createdAt: string; }
export interface AuthResponse { accessToken: string; tokenType: 'Bearer'; expiresIn: number; user: AuthUser; }
export interface SignUpRequest { fullName: string; email: string; password: string; phone?: string; institution: string; role: Exclude<AppRole, 'ADMINISTRATEUR'>; }

const SESSION_KEY = 'covoit-campus-session';

@Injectable({ providedIn: 'root' })
export class AuthSessionService {
    private readonly session = signal<AuthResponse | null>(this.restore());
    readonly user = computed(() => this.session()?.user ?? null);
    readonly role = computed<AppRole>(() => this.user()?.role ?? 'PASSAGER');
    readonly isAuthenticated = computed(() => this.session() !== null);
    readonly accessToken = computed(() => this.session()?.accessToken ?? null);

    constructor(private readonly http: HttpClient, private readonly router: Router) {}

    signIn(email: string, password: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>('/api/auth/signin', { email, password }).pipe(tap((response) => this.save(response)));
    }

    signUp(request: SignUpRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>('/api/auth/signup', request).pipe(tap((response) => this.save(response)));
    }

    logout(): void {
        sessionStorage.removeItem(SESSION_KEY);
        this.session.set(null);
        void this.router.navigateByUrl('/auth/login');
    }

    private save(response: AuthResponse): void {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(response));
        this.session.set(response);
    }

    private restore(): AuthResponse | null {
        try {
            const raw = sessionStorage.getItem(SESSION_KEY);
            if (!raw) return null;
            const saved = JSON.parse(raw) as AuthResponse;
            return saved.accessToken && saved.user ? saved : null;
        } catch {
            sessionStorage.removeItem(SESSION_KEY);
            return null;
        }
    }
}
