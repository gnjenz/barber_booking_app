import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {


  private authUrl =
    'https://identitytoolkit.googleapis.com/v1';

  private user = new BehaviorSubject<any>(null);

  constructor(private http: HttpClient) {}

  get isUserAuthenticated() {

    return this.user.asObservable().pipe(map((user => {
      if(user){
        return !!user.token;

      }else{
        return false;
      }
    })));

  }

  register(email: string, password: string) {

    return this.http.post<any>(
      `${this.authUrl}/accounts:signUp?key=${environment.firebaseAPIKey}`,
      {
        email: email,
        password: password,
        returnSecureToken: true
      }
    ).pipe(
      tap(odgovor => {
        this.sacuvajKorisnika(odgovor);
      })
    );
  }

  login(email: string, password: string) {

    return this.http.post<any>(
      `${this.authUrl}/accounts:signInWithPassword?key=${environment.firebaseAPIKey}`,
      {
        email: email,
        password: password,
        returnSecureToken: true
      }
    ).pipe(
      tap(odgovor => {
        console.log('LOGIN ODGOVOR:', odgovor);

        this.sacuvajKorisnika(odgovor);
      })
    );
  }

  private sacuvajKorisnika(odgovor: any) {

    console.log('ČUVAM TOKEN:', odgovor.idToken);
    console.log('USER ID:', odgovor.localId);

    this.user.next({
      uid: odgovor.localId,
      email: odgovor.email,
      token: odgovor.idToken,

      tokenExpirationDate:
        new Date(
          new Date().getTime() +
          Number(odgovor.expiresIn) * 1000
        )
    });
  }

  getCurrentUser() {

    const korisnik = this.user.value;

    if (!korisnik) {
      return null;
    }

    return {
      uid: korisnik.uid,
      email: korisnik.email
    };
  }

  getUserData() {

    const korisnik = this.user.value;

    if (!korisnik) {
      return null;
    }

    return {
      uid: korisnik.uid,
      email: korisnik.email
    };
  }

  getUserId(): string | null {

    return this.user.value?.uid ?? null;
  }

  getToken(): string | null {

    const korisnik = this.user.value;

    if (!korisnik) {
      return null;
    }

    if (
      korisnik.tokenExpirationDate &&
      korisnik.tokenExpirationDate <= new Date()
    ) {
      this.logout();
      return null;
    }

    console.log('Get token:', korisnik.token);

    return korisnik.token;
  }

  

  logout() {

    this.user.next(null);
  }
}
