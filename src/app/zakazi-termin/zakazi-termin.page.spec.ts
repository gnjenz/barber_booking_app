import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { ZakaziTerminPage } from './zakazi-termin.page';

describe('HomePage', () => {
  let component: ZakaziTerminPage;
  let fixture: ComponentFixture<ZakaziTerminPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ZakaziTerminPage],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ZakaziTerminPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
