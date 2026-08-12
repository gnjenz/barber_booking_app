import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MojiTerminiPageRoutingModule } from './moji-termini-routing.module';
//import { RouterModule } from '@angular/router';
import { MojiTerminiPage } from './moji-termini.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MojiTerminiPageRoutingModule,
    MojiTerminiPage, 
  ],
  
})
export class MojiTerminiPageModule {}
