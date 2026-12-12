
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertController, IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { Termin } from '../services/termin';
import { AuthService } from '../services/auth.service';
import { RouterLink, Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-zakazi-termin',
  templateUrl: './zakazi-termin.page.html',
  styleUrls: ['zakazi-termin.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    RouterLink
  ]
})
export class ZakaziTerminPage {

  selectedHaircut: string = '';

  selectedBeard: string = '';

  selectedDate: string = '';
  selectedTime: string = '';

  today: string = new Date().toISOString().split('T')[0];

  izmenaId: string = "";

  termini: any[] = [];

  sveDostupno: string[] = [
    '10:00',
    '10:30',
    '11:00',
    '11:30',
    '12:00',
    '12:30',
    '13:00',
    '13:30',
    '14:00',
    '14:30',
    '15:00',
    '15:30',
    '16:00',
    '16:30',
    '17:00',
    '17:30',
    '18:00',
    '18:30'
  ];

  zauzetiTermini: string[] = [];

  constructor(
    private alertcontroller: AlertController,
    private terminService: Termin,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router

  ) {}

  async ngOnInit() {
  this.route.queryParams.subscribe(async params => {

    if (params['izmena']) {

      this.izmenaId = params['izmena'];

      console.log(
        'ID termina za izmenu:',
        this.izmenaId
      );

      await this.ucitajTerminZaIzmenu(Number(this.izmenaId));
    }
  });
}

  onServiceChange() {

    this.selectedTime = '';

    if (this.selectedDate) {
      this.onDateChange();
    }
  }

  imaBradu(): boolean {
    return this.selectedBeard !== '' &&
           this.selectedBeard !== 'bez-brade';
  }

  getTrajanjeUsluge(): number {

    const imaSisanje =
      this.selectedHaircut !== '';

    const imaBradu =
      this.imaBradu();

    if (imaSisanje && imaBradu) {
      return 60;
    }

    if (imaSisanje || imaBradu) {
      return 30;
    }

    return 0;
  }

  getNazivUsluge(): string {

    const sisanje = this.selectedHaircut;
    const brada = this.selectedBeard;

    if (sisanje && this.imaBradu()) {
      return `${sisanje} + ${brada}`;
    }

    if (sisanje) {
      return sisanje;
    }

    if (this.imaBradu()) {
      return brada;
    }

    return '';
  }

  vremeUMinute(vreme: string): number {

    const [sati, minuti] =
      vreme.split(':').map(Number);

    return sati * 60 + minuti;
  }

  terminiSePreklapaju(
    pocetak1: number,
    trajanje1: number,
    pocetak2: number,
    trajanje2: number
  ): boolean {

    const kraj1 = pocetak1 + trajanje1;
    const kraj2 = pocetak2 + trajanje2;

    return pocetak1 < kraj2 &&
           pocetak2 < kraj1;
  }


async ucitajTerminZaIzmenu(id: number) {

  try {

    const podaci =
      await this.terminService.vratiSveTermine().toPromise();

    if (!podaci || !podaci[id]) {
      console.error('Termin nije pronađen.');
      return;
    }

    const termin = podaci[id];

    console.log(
      'Termin za izmenu:',
      termin
    );

    this.selectedDate = termin.datum;

    this.selectedTime = termin.vreme;

    if (termin.usluga.includes(' + ')) {

      const delovi =
        termin.usluga.split(' + ');

      this.selectedHaircut =
        delovi[0];

      this.selectedBeard =
        delovi[1];

    } else {

      if (
        termin.usluga === 'Mid Fade' ||
        termin.usluga === 'Low Fade' ||
        termin.usluga === 'Klasično šišanje'
      ) {

        this.selectedHaircut =
          termin.usluga;

        this.selectedBeard =
          'bez-brade';

      } else {

        this.selectedHaircut = '';

        this.selectedBeard =
          termin.usluga;
      }
    }

    await this.onDateChange();

    this.selectedTime = termin.vreme;

  } catch (error) {

    console.error(
      'Greška pri učitavanju termina:',
      error
    );
  }
}
  async onDateChange() {

  if (!this.selectedDate) {
    return;
  }

  this.zauzetiTermini = [];
  this.selectedTime = '';

  const datumSamo =
    this.selectedDate.split('T')[0];

  const danasnjiSamo =
    new Date().toISOString().split('T')[0];

  const vremeSada =
    new Date()
      .toTimeString()
      .split(' ')[0]
      .substring(0, 5);

  if (datumSamo < danasnjiSamo) {

    const alert =
      await this.alertcontroller.create({
        header: 'Greška',
        message:
          'Nije moguće izabrati datum iz prošlosti!',
        buttons: ['OK']
      });

    await alert.present();

    this.selectedDate = '';
    return;
  }

  if (datumSamo === danasnjiSamo) {

    for (const vreme of this.sveDostupno) {

      if (vreme < vremeSada) {
        this.zauzetiTermini.push(vreme);
      }
    }
  }

  const trajanje =
    this.getTrajanjeUsluge();

  if (trajanje === 0) {
    return;
  }

  try {

    this.terminService
      .vratiSveTermine()
      .subscribe({

        next: (data: any) => {

          if (!data) {
            return;
          }

          Object.keys(data).forEach(id => {

            const termin = data[id];

            if (
              this.izmenaId &&
              id === this.izmenaId
            ) {
              return;
            }

            if (termin.datum !== datumSamo) {
              return;
            }

            const postojeciPocetak =
              this.vremeUMinute(termin.vreme);

            const postojeciTrajanje =
              termin.trajanje || 30;

            this.sveDostupno.forEach(vreme => {

              const noviPocetak =
                this.vremeUMinute(vreme);

              if (
                this.terminiSePreklapaju(
                  noviPocetak,
                  trajanje,
                  postojeciPocetak,
                  postojeciTrajanje
                )
              ) {

                this.zauzetiTermini.push(vreme);
              }

            });

          });

          this.zauzetiTermini =
            [...new Set(this.zauzetiTermini)];

          console.log(
            'Zauzeti termini:',
            this.zauzetiTermini
          );

        },

        error: (error) => {

          console.error(
            'Greška pri učitavanju termina:',
            error
          );

        }

      });

  } catch (error) {

    console.error(
      'Greška:',
      error
    );

  }
}

  async zakaziTermin() {

    const trajanje =
      this.getTrajanjeUsluge();

    if (
      trajanje === 0 ||
      !this.selectedDate ||
      !this.selectedTime
    ) {

      const alert =
        await this.alertcontroller.create({
          header: 'Greška',
          message:
            'Izaberi šišanje ili bradu, datum i termin.',
          buttons: ['OK']
        });

      await alert.present();
      return;
    }

    const nazivUsluge =
      this.getNazivUsluge();

    const datum =
      new Date(
        this.selectedDate
      ).toLocaleDateString('sr-RS');

    const alert =
      await this.alertcontroller.create({

        header: 'Potvrda rezervacije',

        message:
          `Usluga: ${nazivUsluge} | ` +
          `Datum: ${datum} | ` +
          `Vreme: ${this.selectedTime} | ` +
          `Trajanje: ${trajanje} min`,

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

  const korisnik =
    this.authService.getCurrentUser();

  if (!korisnik) {

    const alert =
      await this.alertcontroller.create({
        header: 'Greška',
        message:
          'Niste prijavljeni. Molimo prijavite se.',
        buttons: ['OK']
      });

    await alert.present();
    return;
  }

  const termin = {

    usluga:
      this.getNazivUsluge(),

    datum:
      this.selectedDate.split('T')[0],

    vreme:
      this.selectedTime,

    trajanje:
      this.getTrajanjeUsluge(),

    korisnikId:
      korisnik.uid,

    status:
      'zakazan'
  };


  console.log(
    'Termin za čuvanje:',
    termin
  );


  if (this.izmenaId) {

    this.terminService
      .izmeniTermin(
        this.izmenaId,
        termin
      )
      .subscribe({

        next: async () => {

          console.log(
            'Termin uspešno izmenjen.'
          );

          const alert =
            await this.alertcontroller.create({
              header: 'Uspešno',
              message:
                'Termin je uspešno izmenjen.',
              buttons: ['OK']
            });

          await alert.present();

          this.router.navigate([
            '/moji-termini'
          ]);
        },

        error: (error) => {

          console.error(
            'Greška pri izmeni termina:',
            error
          );
        }
      });

    return;
  }



  this.terminService
    .dodajTermin(termin)
    .subscribe({

      next: async () => {

        console.log(
          'Termin uspešno dodat.'
        );

        const alert =
          await this.alertcontroller.create({
            header: 'Uspešno',
            message:
              'Uspešno ste zakazali termin!',
            buttons: ['OK']
          });

        await alert.present();

        this.selectedHaircut = '';
        this.selectedBeard = '';
        this.selectedDate = '';
        this.selectedTime = '';
        this.zauzetiTermini = [];
      },

      error: (error) => {

        console.error(
          'Greška pri upisu:',
          error
        );
      }
    });
}
}
