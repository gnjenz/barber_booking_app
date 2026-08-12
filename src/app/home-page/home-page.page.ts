import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';


@Component({
  selector: 'app-home-page',
  templateUrl: './home-page.page.html',
  styleUrls: ['./home-page.page.scss'],
  imports: [IonicModule, RouterLink]
})
export class HomePagePage implements OnInit {

  constructor(private router : Router) { }

  ngOnInit() {
  }

  idiNaMojeTermine() {
  console.log("Klik radi");
  this.router.navigateByUrl('/moji-termini');
}
}
