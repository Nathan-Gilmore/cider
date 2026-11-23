import { Deck } from '../types/deck.type';

import { InMemoryService } from './in-memory.service';

describe('InMemoryService', () => {
  it('should be created', () => {
    const service = new InMemoryService<Deck, number>();
    expect(service).toBeTruthy();
  });
});
