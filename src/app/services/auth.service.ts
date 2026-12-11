
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private authUrl = 'https://identitytoolkit.googleapis.com/v1';

  private user = new BehaviorSubject<any>(
    JSON.parse(localStorage.getItem('user') || 'null')
  );

  constructor(private http: HttpClient) {}

  get isUserAuthenticated() {
    return this.user.asObservable().pipe(
      map(user => !!user?.token)
    );
  }

  register(
    name: string,
    lastname: string,
    number: string,
    email: string,
    pass: string
  ) {
    return this.http.post<any>(
      `${this.authUrl}/accounts:signUp?key=${environment.firebaseAPIKey}`,
      {
        email,
        password: pass,
        returnSecureToken: true
      }
    ).pipe(
      tap(async odgovor => {
        this.sacuvajKorisnika(odgovor);

        await firstValueFrom(
          this.http.put(
            `${environment.firebaseRDBUrl}/korisnici/${odgovor.localId}.json?auth=${odgovor.idToken}`,
            {
              ime: name,
              prezime: lastname,
              telefon: number,
              email
            }
          )
        );
      })
    );
  }

  login(email: string, pass: string) {
    return this.http.post<any>(
      `${this.authUrl}/accounts:signInWithPassword?key=${environment.firebaseAPIKey}`,
      {
        email,
        password: pass,
        returnSecureToken: true
      }
    ).pipe(
      tap(odgovor => {
        this.sacuvajKorisnika(odgovor);
      })
    );
  }

  private sacuvajKorisnika(odgovor: any) {
    const korisnik = {
      uid: odgovor.localId,
      email: odgovor.email,
      token: odgovor.idToken,
      tokenExpirationDate: new Date(
        Date.now() + Number(odgovor.expiresIn) * 1000
      )
    };

    this.user.next(korisnik);

    localStorage.setItem('token', odgovor.idToken);
    localStorage.setItem('user', JSON.stringify(korisnik));
  }

  getCurrentUser() {
    const korisnik = this.user.value;

    if (!korisnik) return null;

    return {
      uid: korisnik.uid,
      email: korisnik.email
    };
  }

  async getCurrentUserReady() {
    return this.getCurrentUser();
  }

  getUserData() {
    return this.getCurrentUser();
  }

  getUserId(): string | null {
    return this.user.value?.uid ?? null;
  }

  getToken(): string | null {
    const korisnik = this.user.value;

    if (!korisnik) return null;

    if (
      korisnik.tokenExpirationDate &&
      new Date(korisnik.tokenExpirationDate) <= new Date()
    ) {
      this.logout();
      return null;
    }

    return korisnik.token;
  }

  async logout() {
    this.user.next(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
}
