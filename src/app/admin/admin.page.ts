import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, AlertController } from '@ionic/angular';
import { ApiService } from '../services/api.service';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';


@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class AdminPage {

  termini: any[] = [];
  korisnici: any = {};

  constructor(
    private apiService: ApiService,
    private alertController: AlertController,
    private authService: AuthService,
    private router: Router
  ) {}

  ionViewWillEnter() {
    this.ucitajPodatke();
  }

  async ucitajPodatke() {

    try {

      const terminiPodaci = await firstValueFrom(
        this.apiService.get<any>('termini')
      );

      const korisniciPodaci = await firstValueFrom(
        this.apiService.get<any>('korisnici')
      );

      this.korisnici = korisniciPodaci || {};

      if (!terminiPodaci) {
        this.termini = [];
        return;
      }

      this.termini = Object.keys(terminiPodaci).map(id => {

        const termin = terminiPodaci[id];

        const korisnik = this.korisnici[termin.korisnikId];

        return {
          id: id,
          ...termin,

          ime: korisnik?.ime || 'Nepoznato',
          prezime: korisnik?.prezime || '',
          telefon: korisnik?.telefon || 'Nema telefona'
        };

      });

      this.termini.sort((a, b) => {

        const datumA = new Date(`${a.datum}T${a.vreme}`).getTime();
        const datumB = new Date(`${b.datum}T${b.vreme}`).getTime();

        return datumA - datumB;
      });

      console.log('ADMIN TERMINI:', this.termini);

    } catch (error) {

      console.error(
        'Greška pri učitavanju admin podataka:',
        error
      );

    }
  }

  async obrisiTermin(id: string) {

    const alert = await this.alertController.create({
      header: 'Brisanje termina',
      message: 'Da li ste sigurni da želite da obrišete ovaj termin?',
      buttons: [
        {
          text: 'Odustani',
          role: 'cancel'
        },
        {
          text: 'Obriši',
          role: 'destructive',
          handler: async () => {

            try {

              await firstValueFrom(
                this.apiService.delete(`termini/${id}`)
              );

              this.termini =
                this.termini.filter(termin => termin.id !== id);

              console.log('Termin obrisan:', id);

            } catch (error) {

              console.error(
                'Greška pri brisanju termina:',
                error
              );

            }

          }
        }
      ]
    });

    await alert.present();
  }

  async logout() {

  const alert = await this.alertController.create({
    header: 'Odjava',
    message: 'Da li ste sigurni da želite da se odjavite?',
    buttons: [
      {
        text: 'Ne',
        role: 'cancel'
      },
      {
        text: 'Da, odjavi se',
        role: 'destructive',
        handler: async () => {
          await this.authService.logout();
          this.router.navigate(['/login']);
        }
      }
    ]
  });

  await alert.present();
}
}