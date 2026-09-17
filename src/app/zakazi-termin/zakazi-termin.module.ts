import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ZakaziTerminPage } from './zakazi-termin.page';

import { ZakaziTerminPageRoutingModule } from './zakazi-termin-routing.module';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ZakaziTerminPageRoutingModule,
    ZakaziTerminPage
  ],

})
export class ZakaziTerminPageModule {}
