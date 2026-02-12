import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {
        console.log('Non authentifié');
        return router.createUrlTree(['/login']);
    }
    const requiredRoles = route.data['roles'] as string[];
    if (!requiredRoles || authService.hasRole(requiredRoles)) {
        console.log('Accès autorisé');
        return true;
    }
    console.log('Rôles insuffisants');
    return router.createUrlTree(['/notFound']);
};
