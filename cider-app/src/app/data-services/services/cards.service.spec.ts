import { TestBed } from '@angular/core/testing';
import { provideEmptyAppDb } from '../../../testing/empty-app-db';

import { CardsService } from './cards.service';

describe('CardsService', () => {
  let service: CardsService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideEmptyAppDb()] });
    service = TestBed.inject(CardsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
