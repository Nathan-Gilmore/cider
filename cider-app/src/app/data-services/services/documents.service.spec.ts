import { TestBed } from '@angular/core/testing';
import { provideEmptyAppDb } from '../../../testing/empty-app-db';

import { DocumentsService } from './documents.service';

describe('DocumentsService', () => {
  let service: DocumentsService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideEmptyAppDb()] });
    service = TestBed.inject(DocumentsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
