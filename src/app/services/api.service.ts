import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private baseUrl = environment.firebaseRDBUrl;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  get<T>(putanja: string) {

    const token = this.authService.getToken();

    return this.http.get<T>(
      `${this.baseUrl}/${putanja}.json?auth=${token}`
    );
  }

  post<T>(putanja: string, podaci: any) {

    const token = this.authService.getToken();

    return this.http.post<T>(
      `${this.baseUrl}/${putanja}.json?auth=${token}`,
      podaci
    );
  }

  put<T>(putanja: string, podaci: any) {

    const token = this.authService.getToken();

    return this.http.put<T>(
      `${this.baseUrl}/${putanja}.json?auth=${token}`,
      podaci
    );
  }

  delete<T>(putanja: string) {

    const token = this.authService.getToken();

    return this.http.delete<T>(
      `${this.baseUrl}/${putanja}.json?auth=${token}`
    );
  }
}