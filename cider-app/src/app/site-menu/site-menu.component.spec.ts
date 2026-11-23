import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureComponentTest } from '../../testing/component-test';

import { SiteMenuComponent } from './site-menu.component';

describe('SiteMenuComponent', () => {
  let component: SiteMenuComponent;
  let fixture: ComponentFixture<SiteMenuComponent>;

  beforeEach(async () => {
    await configureComponentTest();
    fixture = TestBed.createComponent(SiteMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
