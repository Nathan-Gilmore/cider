import { TestBed } from '@angular/core/testing';
import { provideEmptyAppDb } from '../../../testing/empty-app-db';

import { CardTemplatesService } from './card-templates.service';

describe('CardTemplatesService', () => {
  let service: CardTemplatesService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideEmptyAppDb()] });
    service = TestBed.inject(CardTemplatesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
