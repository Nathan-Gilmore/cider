import { TestBed } from '@angular/core/testing';
import { provideEmptyAppDb } from '../../../testing/empty-app-db';

import { AssetsService } from './assets.service';

describe('AssetsService', () => {
  let service: AssetsService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideEmptyAppDb()] });
    service = TestBed.inject(AssetsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
