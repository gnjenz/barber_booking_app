
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertController, IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { Termin } from '../services/termin';
import { AuthService } from '../services/auth.service';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, RouterLink]
})
export class HomePage {
  private terminiSubscription?: Subscription;
  selectedService: string = '';
  selectedDate: string = '';
  selectedTime: string = '';
  today: string = new Date().toISOString().split('T')[0];
  isModalOpen: boolean = false;
  termini: any[] = [];

  sveDostupno: string[] = [];
  danasnjaVremena: string[] = [];
  zauzetiTermini: string[] = [];

  constructor(
    private alertcontroller: AlertController,
    private terminService: Termin,
    private authService: AuthService
  ) {}

  private generisiTermine(): string[] {
    const termini: string[] = [];

    for (let minuti = 10 * 60; minuti <= 18 * 60 + 30; minuti += 30) {
      const sati = Math.floor(minuti / 60);
      const ostatak = minuti % 60;

      termini.push(
        `${String(sati).padStart(2, '0')}:${String(ostatak).padStart(2, '0')}`
      );
    }

    return termini;
  }

  getTrajanjeUsluge(): number {
    return this.selectedService === 'kombo' ? 60 : 30;
  }

  private uMinute(vreme: string): number {
    const [sati, minuti] = vreme.split(':').map(Number);
    return sati * 60 + minuti;
  }

  private terminiSePreklapaju(
    pocetak1: number,
    trajanje1: number,
    pocetak2: number,
    trajanje2: number
  ): boolean {
    return (
      pocetak1 < pocetak2 + trajanje2 &&
      pocetak2 < pocetak1 + trajanje1
    );
  }

  async azurirajZauzeteTermine() {
    if (!this.selectedDate) return;

    const datum = this.selectedDate.split('T')[0];
    const trajanje = this.getTrajanjeUsluge();

    this.zauzetiTermini = [];

    try {
      const postojeceRezervacije =
        await this.terminService.vratiTermineZaDatum(datum);

      const sada = new Date();
      const danas = sada.toISOString().split('T')[0];
      const trenutnoVreme = sada.getHours() * 60 + sada.getMinutes();
      const krajRadnogVremena = 19 * 60;

      for (const vreme of this.sveDostupno) {
        const pocetak = this.uMinute(vreme);
        const kraj = pocetak + trajanje;

        if (kraj > krajRadnogVremena) {
          this.zauzetiTermini.push(vreme);
          continue;
        }

        if (
          datum < danas ||
          (datum === danas && pocetak <= trenutnoVreme)
        ) {
          this.zauzetiTermini.push(vreme);
          continue;
        }

        const zauzet = postojeceRezervacije.some((termin: any) => {
          if (termin.status === 'otkazan') return false;

          const pocetakPostojeceg = this.uMinute(termin.vreme);
          const trajanjePostojeceg = Number(termin.trajanje) || 30;

          return this.terminiSePreklapaju(
            pocetak,
            trajanje,
            pocetakPostojeceg,
            trajanjePostojeceg
          );
        });

        if (zauzet) {
          this.zauzetiTermini.push(vreme);
        }
      }
    } catch (error) {
      console.error('Greška pri proveri dostupnosti:', error);
    }
  }

  async onDateChange() {
    if (!this.selectedDate) return;

    this.selectedTime = '';

    const datum = this.selectedDate.split('T')[0];
    const danas = new Date().toISOString().split('T')[0];

    if (datum < danas) {
      alert('Nije moguće izabrati datum iz prošlosti!');
      this.selectedDate = '';
      this.zauzetiTermini = [];
      return;
    }

    await this.azurirajZauzeteTermine();
  }

  async onServiceChange() {
    this.selectedTime = '';

    if (this.selectedDate) {
      await this.azurirajZauzeteTermine();
    }
  }

  async zakaziTermin() {
    if (!this.selectedService || !this.selectedDate || !this.selectedTime) {
      const alert = await this.alertcontroller.create({
        header: 'Greška',
        message: 'Izaberi uslugu, datum i termin.',
        buttons: ['OK']
      });

      await alert.present();
      return;
    }

    const usluga =
      this.selectedService === 'sisanje'
        ? 'Klasično šišanje'
        : this.selectedService === 'brada'
        ? 'Sređivanje brade'
        : 'Šišanje + Brada';

    const datum = new Date(this.selectedDate).toLocaleDateString('sr-RS');

    const alert = await this.alertcontroller.create({
      header: 'Potvrda rezervacije',
      message: `
        Usluga: ${usluga} |

        Datum: ${datum} |

        Vreme: ${this.selectedTime}
      `,
      buttons: [
        {
          text: 'Otkaži',
          role: 'cancel'
        },
        {
          text: 'Potvrdi',
          handler: () => {
            this.potvrdiRezervaciju();
          }
        }
      ]
    });

    await alert.present();
  }

  async potvrdiRezervaciju() {
    console.log('Potvrđujem rezervaciju');

    const korisnik = await this.authService.getCurrentUserReady();

    if (!korisnik) {
      const alert = await this.alertcontroller.create({
        header: 'Greška',
        message: 'Niste prijavljeni. Molimo prijavite se.',
        buttons: ['OK']
      });

      await alert.present();
      return;
    }

    await this.azurirajZauzeteTermine();

    if (this.zauzetiTermini.includes(this.selectedTime)) {
      const alert = await this.alertcontroller.create({
        header: 'Termin nije dostupan',
        message: 'Izabrani termin je zauzet. Molimo izaberite drugi.',
        buttons: ['OK']
      });

      await alert.present();
      return;
    }

    const termin = {
      usluga: this.selectedService,
      datum: this.selectedDate.split('T')[0],
      vreme: this.selectedTime,
      trajanje: this.getTrajanjeUsluge(),
      korisnikId: korisnik.uid,
      status: 'zakazan'
    };

    console.log('Podaci za bazu:', termin);

    try {
      await this.terminService.dodajTermin(termin);

      await this.azurirajZauzeteTermine();

      const alert = await this.alertcontroller.create({
        header: 'Uspešno',
        message: 'Uspešno ste zakazali termin!',
        buttons: ['OK']
      });

      await alert.present();
    } catch (error) {
      console.error('Greška pri upisu:', error);

      const greska = await this.alertcontroller.create({
        header: 'Greška',
        message: 'Termin nije sačuvan. Pokušajte ponovo.',
        buttons: ['OK']
      });

      await greska.present();
    }
  }

  ngOnInit() {
  this.sveDostupno = this.generisiTermine();

  this.terminiSubscription = this.terminService.getTermini().subscribe({
    next: data => {
      this.termini = data;
      console.log(data);
    },
    error: error => {
      console.error('Greška pri učitavanju termina:', error);
    }
  });
}

ngOnDestroy() {
  this.terminiSubscription?.unsubscribe();
}


}
