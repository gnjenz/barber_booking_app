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

  async onLogin() {
    this.errorMessage = ''; 
    try {
    
      await this.authService.login(this.email, this.password);
      this.router.navigate(['/home-page']); 
    } catch (error: any) {
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        this.errorMessage = 'Nalog sa ovim podacima ne postoji ili je lozinka netačna.';
      } else if (error.code === 'auth/invalid-email') {
        this.errorMessage = 'Neispravan format email adrese.';
      } else {
        this.errorMessage = 'Došlo je do greške pri prijavi. Proveri podatke.';
      }
    }

  }
}