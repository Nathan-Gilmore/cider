import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureComponentTest } from '../../testing/component-test';

import { ExportCardsComponent } from './export-cards.component';

describe('ExportCardsComponent', () => {
  let component: ExportCardsComponent;
  let fixture: ComponentFixture<ExportCardsComponent>;

  beforeEach(async () => {
    await configureComponentTest();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExportCardsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
