import { HttpClient } from '@angular/common/http';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { TreeModule } from 'primeng/tree';

import { ElectronService } from '../data-services/electron/electron.service';
import { AppDB } from '../data-services/indexed-db/db';
import { AssetsService } from '../data-services/services/assets.service';
import { CardAttributesService } from '../data-services/services/card-attributes.service';
import { CardTemplatesService } from '../data-services/services/card-templates.service';
import { CardsService } from '../data-services/services/cards.service';
import { DecksService } from '../data-services/services/decks.service';
import { DocumentsService } from '../data-services/services/documents.service';
import { ProjectStateService } from '../data-services/services/project-state.service';
import { Asset } from '../data-services/types/asset.type';
import { CardTemplate } from '../data-services/types/card-template.type';
import { CardToHtmlPipe } from '../shared/pipes/template-to-html.pipe';
import { SiteSidebarComponent } from './site-sidebar.component';

describe('SiteSidebarComponent', () => {
  let component: SiteSidebarComponent;
  let fixture: ComponentFixture<SiteSidebarComponent>;
  let templates: jasmine.SpyObj<CardTemplatesService>;
  let assets: Asset[];
  let changes: Subject<{ type: string }>;
  const firstTemplate: CardTemplate = { id: 11, deckId: 1, name: 'Front', html: '<div></div>', css: '' };
  const secondTemplate: CardTemplate = { id: 22, deckId: 2, name: 'Back', html: '<div></div>', css: '' };
  const unrelatedTemplate: CardTemplate = {
    id: 33,
    deckId: 2,
    name: 'Unrelated',
    html: '<img src="{{assets.other-icons.travel-marker}}">',
    css: '.card { background-image: url({{assets.other-icons.travel-marker}}); }'
  };
  const expectedMatches = [
    { deckId: 1, deckName: 'Events', templateId: 11, templateName: 'Front' },
    { deckId: 2, deckName: 'Trade', templateId: 22, templateName: 'Back' }
  ];
  let asset: Asset;

  beforeEach(() => {
    asset = { id: 1, path: 'Map Icons', name: 'Travel Marker', file: new Blob() };
    assets = [asset];
    changes = new Subject();
    templates = jasmine.createSpyObj<CardTemplatesService>('CardTemplatesService', ['getAllUnfiltered']);
    templates.getAllUnfiltered.and.resolveTo([]);
    TestBed.configureTestingModule({
      declarations: [SiteSidebarComponent],
      imports: [TreeModule],
      providers: [
        { provide: AssetsService, useValue: {
          getAssetUrls: () => of({ 'map-icons': { 'travel-marker': 'blob:travel-marker' } }),
          getAllMetadata: async () => assets,
          getFolders: async () => ['Map Icons']
        } },
        { provide: CardTemplatesService, useValue: templates },
        { provide: CardsService, useValue: { getAllUnfiltered: async () => [] } },
        { provide: DecksService, useValue: { getAll: async () => [
          { id: 1, name: 'Events' }, { id: 2, name: 'Trade' }
        ] } },
        CardToHtmlPipe,
        { provide: AppDB, useValue: { isOpen: () => true, onChange: () => changes } },
        { provide: DocumentsService, useValue: { getAll: async () => [] } },
        { provide: ElectronService, useValue: {
          isElectron: () => false,
          getIsProjectOpen: () => new BehaviorSubject(false),
          getProjectHomeUrl: () => of({ path: '/test-project' })
        } },
        { provide: ProjectStateService, useValue: { getDirtyEntities: () => of([]) } },
        { provide: TranslateService, useValue: { stream: (key: string) => of(key), instant: (key: string) => key } },
        ...[CardAttributesService, HttpClient, Router].map(provide => ({ provide, useValue: {} }))
      ]
    }).overrideTemplate(SiteSidebarComponent, '<p-tree [value]="files" [trackBy]="trackFile" />');
    fixture = TestBed.createComponent(SiteSidebarComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('removes a deleted asset without rebuilding surviving rows or reopening collapsed decks', fakeAsync(() => {
    assets.push(...Array.from({ length: 30 }, (_, index) => ({
      ...asset, id: index + 2, name: `Asset ${index + 2}`
    })));
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    const tree: HTMLElement = fixture.nativeElement;
    const scrollPane = tree.querySelector<HTMLElement>('.p-tree-root')!;
    scrollPane.style.height = '160px';
    scrollPane.style.flex = 'none';
    scrollPane.querySelector<HTMLElement>('[aria-label="sidebar.decks"] button')!.click();
    fixture.detectChanges();
    const survivingRow = scrollPane.querySelector('[aria-label="Asset 20"]');
    scrollPane.scrollTop = 200;
    const scrollTop = scrollPane.scrollTop;
    expect(scrollTop).toBeGreaterThan(0);

    assets = assets.filter(item => item.id !== asset.id);
    changes.next({ type: 'delete' });
    changes.next({ type: 'update' });
    tick(500);
    fixture.detectChanges();

    expect(scrollPane.querySelector('[aria-label="Travel Marker"]')).toBeNull();
    expect(scrollPane.querySelector('[aria-label="Asset 20"]')).toBe(survivingRow);
    expect(scrollPane.querySelector('[aria-label="sidebar.decks"]')?.getAttribute('aria-expanded')).toBe('false');
    expect(scrollPane.scrollTop).toBe(scrollTop);
  }));

  it('Find Usage successfully finds CSS usages in multiple templates', async () => {
    templates.getAllUnfiltered.and.resolveTo([
      { ...firstTemplate, css: '.card { background-image: url({{assets.map-icons.travel-marker}}); }' },
      { ...secondTemplate, css: '.marker { mask-image: url({{index assets.map-icons "Travel Marker"}}); }' },
      unrelatedTemplate
    ]);

    await component.openAssetUsage(asset);

    expect(component.assetUsageVisible).toBeTrue();
    expect(component.assetUsage?.matches).toEqual(expectedMatches);
  });

  it('Find Usage successfully finds HTML usages in multiple templates', async () => {
    templates.getAllUnfiltered.and.resolveTo([
      { ...firstTemplate, html: '<img src="{{assets.map-icons.travel-marker}}">' },
      { ...secondTemplate, html: '<img src="{{index assets.map-icons \'Travel Marker\'}}">' },
      unrelatedTemplate
    ]);

    await component.openAssetUsage(asset);

    expect(component.assetUsageVisible).toBeTrue();
    expect(component.assetUsage?.matches).toEqual(expectedMatches);
  });
});
