import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { map, take } from 'rxjs';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.isUserAuthenticated.pipe(
    take(1), 
    map(isAuthenticated => {
      if (!isAuthenticated) {
        
        router.navigateByUrl('/login');
        return false;
      }
      return true;
    })
  );
};