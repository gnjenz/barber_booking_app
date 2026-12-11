
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertController, IonicModule } from '@ionic/angular';
import { Termin } from '../services/termin';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-moji-termini',
  templateUrl: './moji-termini.page.html',
  styleUrls: ['./moji-termini.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule]
})
export class MojiTerminiPage {

  termini: any[] = [];

  constructor(
    private terminService: Termin,
    private authService: AuthService,
    private alertcontroller: AlertController,
    private router: Router
  ) {}

  ionViewWillEnter() {
    console.log('MojiTerminiPage: otvorena stranica');
    this.ucitajTermine();
  }

  async ucitajTermine() {
    console.log('Učitavam...');

    const korisnik = await this.authService.getCurrentUserReady();

    if (!korisnik || !korisnik.uid) {
      console.log('Nema prijavljenog korisnika');
      this.termini = [];
      return;
    }

    try {
      this.termini = await firstValueFrom(
        this.terminService.vratiTermineKorisnika(korisnik.uid)
      );

      console.log('Učitani termini:', this.termini);

      const sada = new Date();

      for (const termin of [...this.termini]) {
        const datumTermina = new Date(
          `${termin.datum}T${termin.vreme}`
        );

        if (datumTermina < sada) {
          await this.obrisiTermin(termin.id);
        }
      }

      this.termini = await firstValueFrom(
        this.terminService.vratiTermineKorisnika(korisnik.uid)
      );

    } catch (error) {
      console.error('Greška pri učitavanju termina:', error);
    }
  }

  izmeniTermin(id: string) {
    this.router.navigate(['/zakazi-termin'], {
      queryParams: { izmena: id }
    });
  }

  async otkaziTermin(id: string) {
    const alert = await this.alertcontroller.create({
      header: 'Otkazivanje termina',
      message: 'Da li ste sigurni da želite da otkažete ovaj termin?',
      buttons: [
        {
          text: 'Ipak ne želim',
          role: 'cancel'
        },
        {
          text: 'Otkaži',
          role: 'destructive',
          handler: async () => {
            await this.obrisiTermin(id);
          }
        }
      ]
    });

    await alert.present();
  }

  async obrisiTermin(id: string) {
    try {
      await firstValueFrom(
        this.terminService.obrisiTermin(id)
      );

      console.log('Termin uspešno obrisan:', id);

      this.termini = this.termini.filter(
        termin => termin.id !== id
      );

    } catch (error) {
      console.error('Greška pri brisanju termina:', error);
    }
  }
}
