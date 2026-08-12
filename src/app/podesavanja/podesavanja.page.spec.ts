import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PodesavanjaPage } from './podesavanja.page';

describe('PodesavanjaPage', () => {
  let component: PodesavanjaPage;
  let fixture: ComponentFixture<PodesavanjaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PodesavanjaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
