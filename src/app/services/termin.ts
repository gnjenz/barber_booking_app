
import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Termin {

  constructor(private api: ApiService) {}

  dodajTermin(termin: any): Observable<any> {
    return this.api.post<any>('termini', termin);
  }

  vratiSveTermine(): Observable<any[]> {
    return this.api.get<any>('termini').pipe(
      map(podaci => {
        if (!podaci) {
          return [];
        }

        return Object.entries(podaci).map(
          ([id, vrednost]: [string, any]) => ({
            id,
            ...vrednost
          })
        );
      })
    );
  }

  vratiTermineKorisnika(korisnikId: string): Observable<any[]> {
    return this.vratiSveTermine().pipe(
      map(termini =>
        termini.filter(
          termin => termin.korisnikId === korisnikId
        )
      )
    );
  }

  vratiTermineZaDatum(datum: string): Observable<any[]> {
    return this.vratiSveTermine().pipe(
      map(termini =>
        termini.filter(
          termin => termin.datum === datum
        )
      )
    );
  }

  vratiZauzeteTermine(datum: string): Observable<string[]> {
    return this.vratiTermineZaDatum(datum).pipe(
      map(termini =>
        termini
          .filter(termin => termin.status !== 'otkazan')
          .map(termin => termin.vreme)
      )
    );
  }

  izmeniTermin(id: string, termin: any): Observable<any> {
    return this.api.put<any>(`termini/${id}`, termin);
  }

  obrisiTermin(id: string): Observable<any> {
    return this.api.delete<any>(`termini/${id}`);
  }

  getTermini(): Observable<any[]> {
    return this.vratiSveTermine();
  }
}
