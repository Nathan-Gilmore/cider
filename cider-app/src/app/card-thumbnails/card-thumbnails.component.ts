import { Component, OnInit } from '@angular/core';
import { CardTemplatesService } from '../data-services/services/card-templates.service';
import { CardsService } from '../data-services/services/cards.service';
import { Card } from '../data-services/types/card.type';
import { LocalStorageService } from '../data-services/local-storage/local-storage.service';
import { previewOffsetPx } from '../shared/utils/preview-offset';
import { FilterService } from 'primeng/api';
import { TranslateService } from '@ngx-translate/core';

@Component({
    selector: 'app-card-thumbnails',
    templateUrl: './card-thumbnails.component.html',
    styleUrls: ['./card-thumbnails.component.scss'],
    standalone: false
})
export class CardThumbnailsComponent implements OnInit {
  trimInset = 0;
  layout = 'grid';
  layoutOptions = [{ label: 'Grid', value: 'grid' }, { label: 'Showcase', value: 'showcase' }];
  query = '';
  filteredCards: Card[] = [];
  first = 0;
  thumbnailCards: Card[] = [];
  zoomLevel: number = 0.3;
  zoomOptions: any[] = [
    { label: 's', value: 0.2 },
    { label: 'm', value: 0.3 },
    { label: 'l', value: 0.5 },
    { label: 'xl', value: 0.8 }
  ];
  sideSelected: string = 'fronts';
  sideOptions: any[] = [
    { label: 'Fronts', value: 'fronts' },
    { label: 'Backs', value: 'backs' },
    { label: 'Both', value: 'both' }
  ];
  filterFields: string[] = [];
  copyOptions: any[] = [
    { label: 'Singles', value: 'singles' },
    { label: 'Copies', value: 'copies' }
  ];
  copySelected: string = 'copies';


  constructor(public cardsService: CardsService,
    private storage: LocalStorageService,
    private translate: TranslateService,
    private filters: FilterService,
    public templatesService: CardTemplatesService) { }

  ngOnInit(): void {
    const settings = this.storage.getPreviewSettings();
    this.trimInset = previewOffsetPx(settings?.trimOffset ?? 0.125, settings?.trimUnit ?? 'in');
    this.refreshCards();
    this.cardsService.getFields().then(fields => {
      this.filterFields = fields.map(field => field.field);
      this.applyFilter();
    });

    // update side options labels and copy options labels
    // whenever the language changes
    this.translate.stream('welcome.title').subscribe(() => {
      this.layoutOptions[0].label = this.translate.instant('showcase.grid');
      this.layoutOptions[1].label = this.translate.instant('showcase.title');
      this.sideOptions[0].label = this.translate.instant('controls.fronts');
      this.sideOptions[1].label = this.translate.instant('controls.backs');
      this.sideOptions[2].label = this.translate.instant('controls.both');
      this.copyOptions[0].label = this.translate.instant('controls.singles');
      this.copyOptions[1].label = this.translate.instant('controls.copies');
    });
  }

  refreshCards() {
    this.cardsService.getAll().then(cards => {
      const expandedList: Card[] = [];
      cards.forEach(card => {
        if (this.copySelected === 'singles') {
          expandedList.push(card);
        } else {
          for (let i = 0; i < (typeof card.count === 'undefined' ? 1 : card.count); i++) {
            expandedList.push(card);
          }
        }
      });
      this.thumbnailCards = expandedList;
      this.applyFilter();
    });
  }

  applyFilter() {
    this.first = 0;
    this.filteredCards = this.query
      ? this.filters.filter(this.thumbnailCards, this.filterFields, this.query, 'contains')
      : this.thumbnailCards;
  }

}
