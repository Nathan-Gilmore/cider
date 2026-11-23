import { TestBed } from '@angular/core/testing';
import { provideEmptyAppDb } from '../../../testing/empty-app-db';

import { DecksService } from './decks.service';

describe('DecksService', () => {
  let service: DecksService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideEmptyAppDb()] });
    service = TestBed.inject(DecksService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
