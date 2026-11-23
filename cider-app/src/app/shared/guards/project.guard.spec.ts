import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ProjectGuard } from './project.guard';

describe('ProjectGuard', () => {
  let guard: ProjectGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    guard = TestBed.inject(ProjectGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
