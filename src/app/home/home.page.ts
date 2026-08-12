import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertController, IonicModule } from '@ionic/angular'; 
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Firestore, collection, addDoc, query, where, getDocs } from '@angular/fire/firestore';
import { Termin } from '../services/termin';
import { AuthService } from '../services/auth.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, RouterLink] 
})
export class HomePage {
  selectedService: string = '';
  selectedDate: string = '';
  selectedTime: string = '';
  today: string = new Date().toISOString().split('T')[0];  
  isModalOpen: boolean = false; 
  termini: any[] = [];


  sveDostupno: string[] = ['10:00', '11:00', '12:30', '14:00', '15:30', '17:00', '18:30'];
  danasnjaVremena: string[] = [];
  zauzetiTermini: string[] = [];

  constructor(private router: Router, private firestore: Firestore, private alertcontroller: AlertController,   private terminService: Termin,   private authService: AuthService

) {}

  async onDateChange() {
    if (!this.selectedDate) return;
    
    
    this.zauzetiTermini = [];
    this.selectedTime = ''; 
    const datumSamo = this.selectedDate.split('T')[0];
    const danasnjiSamo = new Date().toISOString().split('T')[0];
    const vremeSada = new Date().toTimeString().split(' ')[0].substring(0, 5);


    if(datumSamo === danasnjiSamo ) {
    for(const vreme of this.sveDostupno) {
      if(vreme < vremeSada){
        this.zauzetiTermini.push(vreme);
      }
    }}
 
  if (datumSamo < danasnjiSamo) {
    alert('Nije moguće izabrati datum iz prošlosti!');
    this.selectedDate = ''; 
    this.zauzetiTermini = [];
    this.selectedTime = '';
    return;
  }

    try {
      const q = query(
        collection(this.firestore, 'termini'), 
        where('datum', '==', datumSamo)
      );
      
      const querySnapshot = await getDocs(q);
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        this.zauzetiTermini.push(data['vreme']);
      });
    } catch (error) {
      console.error('Greška pri učitavanju zauzetih termina:', error);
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
    this.selectedService === 'šišanje'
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


      Vreme: ${this.selectedTime}`
    ,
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

    console.log("Potvrđujem rezervaciju"); 

    const korisnik = this.authService.getCurrentUser();

    if(!korisnik){

      const alert = await this.alertcontroller.create({
        header: 'Greška',
        message: 'Niste prijavljeni. Molimo prijavite se.',
        buttons: ['OK']
      });
    }


  const termin = {

    usluga: this.selectedService,

    datum: this.selectedDate.split('T')[0], 

    vreme: this.selectedTime,

    korisnikId: korisnik?.uid, 

    status: "zakazan"

  };

  console.log("Podaci za bazu:", termin);

  try {

    await this.terminService.dodajTermin(termin);

    console.log("3. Upisano u Firebase");


    const alert = await this.alertcontroller.create({
      header: 'UspeŠno',
      message: 'UspeŠno ste zakazali termin!',
      buttons: ['OK']
    });

  } 
  catch(error) {

    console.error("4. Greška pri upisu:", error);

  }


}
ngOnInit() {

  this.terminService.getTermini().subscribe(data => {

    this.termini = data;

    console.log(data);

  });


}


 }