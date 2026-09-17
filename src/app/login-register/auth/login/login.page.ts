import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { AuthService } from './../../../services/auth.service'; 
import { CommonModule } from '@angular/common'; 


@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, FormsModule, RouterModule, CommonModule]
})
export class LoginPage {

  email: string = '';
  password: string = '';
  errorMessage: string = '';
  constructor(private authService: AuthService, private router: Router) { }

onLogin() {
  this.errorMessage = '';

  this.authService.login(this.email, this.password).subscribe({
    next: (odgovor: any) => {

      if(this.email === 'admin@admin.com' ) {
        this.router.navigate(['/admin']);
      }else

      this.router.navigate(['/home-page']);
    },

    error: (error: any) => {

      console.error('Greška pri loginu:', error);

      this.errorMessage =
        'Pogrešan email ili lozinka.';
    }
  });
}

}