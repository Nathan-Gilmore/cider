import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureComponentTest } from '../../testing/component-test';

import { ExportSelectionDialogComponent } from './export-selection-dialog.component';

describe('ExportSelectionDialogComponent', () => {
  let component: ExportSelectionDialogComponent;
  let fixture: ComponentFixture<ExportSelectionDialogComponent>;

  beforeEach(async () => {
    await configureComponentTest();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExportSelectionDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
