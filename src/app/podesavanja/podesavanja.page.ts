import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { AlertController } from '@ionic/angular';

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
  email: string = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private alertcontroller: AlertController
  ) {}

  async ionViewWillEnter() {

    const korisnik = await this.authService.getUserData();

    if (korisnik) {
      this.ime = korisnik['ime'];
      this.prezime = korisnik['prezime'];
      this.email = korisnik['email'];
    }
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

  async odjaviMe() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}