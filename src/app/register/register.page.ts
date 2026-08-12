import { Component } from '@angular/core';
import { IonicModule, MenuController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from './../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    FormsModule,
    CommonModule
  ]
})
export class RegisterPage {

  name: string = '';
  lastname: string = '';
  number: string = '';
  regEmail: string = '';
  regPassword: string = '';
  errorMessage: string = '';

  constructor(
    private menuController: MenuController,
    private router: Router,
    private authService: AuthService
  ) {}

  ionViewWillEnter() {
    this.menuController.enable(false);
  }

  gotoLogin() {
    this.router.navigate(['/login']);
  }

  async onRegister() {
    try {

      await this.authService.register(
        this.name,
        this.lastname,
        this.number,
        this.regEmail,
        this.regPassword,
      );

      console.log('Uspešna registracija!');

      this.router.navigate(['/home-page']);

    } catch (error: any) {

      if (error.code === 'auth/email-already-in-use') {
        this.errorMessage = 'Ovaj email je već zauzet!';
      } 
      else if (error.code === 'auth/invalid-email') {
        this.errorMessage = 'Neispravan format email adrese!';
      } 
      else if (error.code === 'auth/weak-password') {
        this.errorMessage = 'Lozinka mora imati najmanje 6 karaktera!';
      } 
      else {
        this.errorMessage = 'Došlo je do greške!';
      }

    }
  }
}