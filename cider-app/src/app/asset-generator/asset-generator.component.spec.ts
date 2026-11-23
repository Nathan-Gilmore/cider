import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureComponentTest } from '../../testing/component-test';

import { AssetGeneratorComponent } from './asset-generator.component';

describe('AssetGeneratorComponent', () => {
  let component: AssetGeneratorComponent;
  let fixture: ComponentFixture<AssetGeneratorComponent>;

  beforeEach(async () => {
    await configureComponentTest();

    fixture = TestBed.createComponent(AssetGeneratorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
