import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';

const routes: Routes = [
  {
    path: 'zakazi-termin',
    loadChildren: () => import('./zakazi-termin/zakazi-termin.module').then( m => m.ZakaziTerminPageModule),
    
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'home-page',
    loadChildren: () => import('./home-page/home-page.module').then( m => m.HomePagePageModule),
    canActivate: [authGuard]
  },
  {
    path: 'login',
    loadChildren: () => import('./login-register/auth/login/login.module').then( m => m.LoginPageModule)
  },
 
  {
    path: 'register',
    loadChildren: () => import('./register/register.module').then( m => m.RegisterPageModule)
  },
  {
    path: 'moji-termini',
    loadChildren: () => import('./moji-termini/moji-termini.module').then( m => m.MojiTerminiPageModule),
    canActivate: [authGuard]
  },
  {
    path: 'podesavanja',
    loadChildren: () => import('./podesavanja/podesavanja.module').then( m => m.PodesavanjaPageModule),
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then( m => m.AdminPageModule),
    canActivate: [authGuard]
  }

];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
