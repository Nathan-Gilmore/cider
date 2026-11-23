import { TestBed } from '@angular/core/testing';
import { configureComponentTest } from '../testing/component-test';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await configureComponentTest();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'cider'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('cider');
  });

  it('should render the router outlet inside the site layout', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-site-template router-outlet')).not.toBeNull();
  });
});
