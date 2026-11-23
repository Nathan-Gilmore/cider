import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureComponentTest } from '../../testing/component-test';

import { TemplateGeneratorComponent } from './template-generator.component';

describe('TemplateGeneratorComponent', () => {
  let component: TemplateGeneratorComponent;
  let fixture: ComponentFixture<TemplateGeneratorComponent>;

  beforeEach(async () => {
    await configureComponentTest();

    fixture = TestBed.createComponent(TemplateGeneratorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
