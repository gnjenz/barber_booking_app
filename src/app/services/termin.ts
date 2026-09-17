import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class Termin {

  constructor(private api: ApiService) {}

  dodajTermin(termin: any) {

    return this.api.post<any>('termini', termin);
  }

  vratiSveTermine() {

    return this.api.get<any>('termini');
  }

  async vratiTermineKorisnika(korisnikId: string) {

    const termini = await this.api
      .get<any>('termini')
      .toPromise();

    if (!termini) {
      return [];
    }

    return Object.keys(termini)
      .map(id => ({
        id: id,
        ...termini[id]
      }))
      .filter(termin => termin.korisnikId === korisnikId);
  }


  izmeniTermin(id: string, termin: any) {

    return this.api.put<any>(
      `termini/${id}`,
      termin
    );
  }

  
  obrisiTermin(id: string) {

    return this.api.delete<any>(
      `termini/${id}`
    );
  }
}