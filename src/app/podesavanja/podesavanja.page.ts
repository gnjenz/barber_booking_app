import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router, RouterLink } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-podesavanja',
  templateUrl: './podesavanja.page.html',
  styleUrls: ['./podesavanja.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule,
    RouterLink
  ]
})
export class PodesavanjaPage {

  ime: string = '';
  prezime: string = '';
  telefon: string = '';
  email: string = '';

  constructor(
  private authService: AuthService,
  private apiService: ApiService,
  private router: Router,
  private alertcontroller: AlertController
) {}

  ionViewWillEnter() {

    console.log('IonWillEnter...');

  const korisnik = this.authService.getCurrentUser();

    console.log('KORISNIK:', korisnik);
    
  if (!korisnik || !korisnik.uid) {
    return;
  }

  this.apiService
    .get<any>(`korisnici/${korisnik.uid}`)
    .subscribe({
      next: (podaci) => {

        console.log('PODACI KORISNIKA:', podaci);

        if (podaci) {
          this.ime = podaci.ime || '';
          this.prezime = podaci.prezime || '';
          this.telefon = podaci.telefon || '';
          this.email = podaci.email || korisnik.email || '';
        }
      },

      error: (error) => {
        console.error(
          'Greška pri učitavanju korisnika:',
          error
        );
      }
    });
}

  async odjava() {

    const alert = await this.alertcontroller.create({
      header: 'Odjava',
      message: 'Da li ste sigurni da želite da se odjavite?',
      buttons: [
        {
          text: 'Otkaži',
          role: 'cancel'
        },
        {
          text: 'Potvrdi',
          handler: () => {
            this.odjaviMe();
          }
        }
      ]
    });

    await alert.present();
  }

  odjaviMe() {

    this.authService.logout();

    this.router.navigate(['/login']);
  }
}