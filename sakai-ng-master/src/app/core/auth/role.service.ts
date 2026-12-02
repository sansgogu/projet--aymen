import { computed, Injectable, inject } from '@angular/core';
import { AuthSessionService } from './auth-session.service';
import { AppRole } from './auth-session.service';
export type { AppRole } from './auth-session.service';

@Injectable({ providedIn: 'root' })
export class RoleService {
    private readonly auth = inject(AuthSessionService);
    readonly role = computed<AppRole>(() => this.auth.role());
}
