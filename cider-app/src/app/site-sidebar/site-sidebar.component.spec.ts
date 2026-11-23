import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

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
  let templates: jasmine.SpyObj<CardTemplatesService>;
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
    templates = jasmine.createSpyObj<CardTemplatesService>('CardTemplatesService', ['getAllUnfiltered']);
    TestBed.configureTestingModule({
      declarations: [SiteSidebarComponent],
      providers: [
        { provide: AssetsService, useValue: {
          getAssetUrls: () => of({ 'map-icons': { 'travel-marker': 'blob:travel-marker' } })
        } },
        { provide: CardTemplatesService, useValue: templates },
        { provide: CardsService, useValue: { getAllUnfiltered: async () => [] } },
        { provide: DecksService, useValue: { getAll: async () => [
          { id: 1, name: 'Events' }, { id: 2, name: 'Trade' }
        ] } },
        CardToHtmlPipe,
        ...[AppDB, CardAttributesService, DocumentsService, ElectronService, HttpClient,
          ProjectStateService, Router, TranslateService].map(provide => ({ provide, useValue: {} }))
      ]
    }).overrideTemplate(SiteSidebarComponent, '');
    component = TestBed.createComponent(SiteSidebarComponent).componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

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
