import { Component } from '@angular/core';
import { IonicModule, MenuController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from './../services/auth.service';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './../services/api.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    FormsModule,
    CommonModule, 
    RouterModule
  ]
})
export class RegisterPage {

  name: string = '';
  lastname: string = '';
  number: string = '';
  regEmail: string = '';
  regPassword: string = '';
  errorMessage: string = '';

 constructor(
  private authService: AuthService,
  private apiService: ApiService,
  private router: Router
) {}

 

  gotoLogin() {
    this.router.navigate(['/login']);
  }

onRegister() {
  this.errorMessage = '';

  if (
    !this.name?.trim() ||
    !this.lastname?.trim() ||
    !this.number?.trim() ||
    !this.regEmail?.trim() ||
    !this.regPassword?.trim()
  ) {
    this.errorMessage = 'Molimo popunite sva polja.';
    return;
  }

  this.authService.register(this.regEmail, this.regPassword, this.name, this.number, this.lastname).subscribe({
    next: (odgovor) => {

      const korisnikId = odgovor.localId;

      const podaci = {
        ime: this.name,
        prezime: this.lastname,
        telefon: this.number,
        email: this.regEmail
      };

      this.apiService.put(`korisnici/${korisnikId}`, podaci).subscribe({
        next: () => {
          console.log('Korisnik uspešno sačuvan');

          this.router.navigate(['/home-page']);
        },

        error: (error) => {
          console.error('Greška pri čuvanju korisnika:', error);
          this.errorMessage = 'Greška pri čuvanju podataka.';
        }
      });
    },

    error: (error) => {
      console.error('Greška pri registraciji:', error);

      this.errorMessage =
        error?.error?.error?.message ||
        'Greška pri registraciji.';
    }
  });
}
}

