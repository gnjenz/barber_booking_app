import { TestBed } from '@angular/core/testing';

import { Termin } from './termin';

describe('Termin', () => {
  let service: Termin;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Termin);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
