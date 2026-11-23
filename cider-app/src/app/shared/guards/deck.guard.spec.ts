import { TestBed } from '@angular/core/testing';
import { provideEmptyAppDb } from '../../../testing/empty-app-db';

import { DeckGuard } from './deck.guard';

describe('DeckGuard', () => {
  let guard: DeckGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideEmptyAppDb()] });
    guard = TestBed.inject(DeckGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
