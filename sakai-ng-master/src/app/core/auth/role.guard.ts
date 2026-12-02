import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AppRole, RoleService } from './role.service';

export const roleGuard: CanActivateFn = (route) => {
    const allowedRoles = route.data['roles'] as AppRole[] | undefined;
    const currentRole = inject(RoleService).role();
    return !allowedRoles || allowedRoles.includes(currentRole) || inject(Router).parseUrl('/');
};
