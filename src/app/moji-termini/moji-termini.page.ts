import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertController, IonicModule } from '@ionic/angular';
import { Termin } from '../services/termin';
import { RouterModule } from '@angular/router';
import { Firestore, deleteDoc, doc } from '@angular/fire/firestore';
import { AuthService } from '../services/auth.service';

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
    private firestore: Firestore,
    private authService: AuthService,
    private alertcontroller: AlertController
  ) {}

  ionViewWillEnter() {
    console.log("MojiTerminiPage: otvorena stranica");
    this.ucitajTermine();
  }

  async ucitajTermine() {
    console.log("Učitavam...");

    const korisnik = this.authService.getCurrentUser();

    if (!korisnik) {
      console.log("Nema prijavljenog korisnika");
      return;
    }

    this.termini = await this.terminService.vratiTermine(korisnik.uid);

    console.log("Učitani termini:", this.termini);

    const sada = new Date();

    for (const termin of this.termini) {
      const datumTermina = new Date(`${termin.datum}T${termin.vreme}`);

      if (datumTermina < sada) {
        await this.obrisiTermin(termin.id);
      }
    }

    this.termini = await this.terminService.vratiTermine(korisnik.uid);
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
      const terminRef = doc(this.firestore, 'termini', id);

      await deleteDoc(terminRef);

      console.log("Termin uspešno obrisan:", id);

      this.termini = this.termini.filter(termin => termin.id !== id);

    } catch (error) {
      console.error("Greška pri brisanju termina:", error);
    }
  }
}