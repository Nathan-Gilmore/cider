import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';

import { AssetsService } from '../data-services/services/assets.service';
import { AssetComponent } from './asset.component';

describe('AssetComponent', () => {
  let component: AssetComponent;
  let fixture: ComponentFixture<AssetComponent>;
  let assetUrls: BehaviorSubject<object>;
  let assetsService: jasmine.SpyObj<AssetsService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    assetUrls = new BehaviorSubject({});
    assetsService = jasmine.createSpyObj('AssetsService', ['getAssetUrls', 'get']);
    assetsService.getAssetUrls.and.returnValue(assetUrls);
    assetsService.get.and.resolveTo({ id: 1, name: 'Travel Marker', file: new Blob() });
    router = jasmine.createSpyObj('Router', ['navigateByUrl']);
    router.navigateByUrl.and.resolveTo(true);
    TestBed.configureTestingModule({
      declarations: [AssetComponent],
      providers: [
        { provide: AssetsService, useValue: assetsService },
        { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ assetId: '1' })) } },
        { provide: Router, useValue: router }
      ]
    }).overrideTemplate(AssetComponent, '{{ asset.name }}');

    fixture = TestBed.createComponent(AssetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('returns to Assets when the displayed asset is deleted', async () => {
    await fixture.whenStable();
    expect(component.asset.name).toBe('Travel Marker');

    assetsService.get.and.resolveTo(undefined);
    assetUrls.next({});
    await fixture.whenStable();

    expect(router.navigateByUrl).toHaveBeenCalledOnceWith('/assets', { replaceUrl: true });
    expect(component.asset.name).toBe('Travel Marker');
  });
});
