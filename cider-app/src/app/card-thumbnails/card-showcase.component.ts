import { AfterViewInit, Component, DestroyRef, ElementRef, Input, OnChanges, OnDestroy, SimpleChanges, ViewChild, ViewContainerRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CardPreviewComponent } from '../card-preview/card-preview.component';
import { CardTemplatesService } from '../data-services/services/card-templates.service';
import { AssetsService } from '../data-services/services/assets.service';
import { Card } from '../data-services/types/card.type';
import FileUtils from '../shared/utils/file-utils';
import { drawShowcase, ShowcaseStyle } from './showcase-canvas';

@Component({
  selector: 'app-card-showcase',
  templateUrl: './card-showcase.component.html',
  styleUrls: ['./card-showcase.component.scss'],
  standalone: false
})
export class CardShowcaseComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() cards: Card[] = [];
  @Input() cropInset = 0;
  @Input() side = 'fronts';
  @ViewChild('stage', { static: true }) stage!: ElementRef<HTMLCanvasElement>;
  @ViewChild('capture', { read: ViewContainerRef, static: true }) capture!: ViewContainerRef;
  selected: number[] = [];
  style: ShowcaseStyle = { arrangement: 'row', spacing: 1.1, reflection: 0.23, background: '#ffffff', reverse: false };
  status: 'empty' | 'loading' | 'ready' | 'error' = 'empty';
  private generation = 0;
  private images: HTMLImageElement[] = [];
  private cache = new Map<string, HTMLImageElement>();
  private initialized = false;

  constructor(private templates: CardTemplatesService, private assets: AssetsService, private destroyRef: DestroyRef) {}

  ngAfterViewInit() {
    this.initialized = true;
    this.assets.getAssetUrls().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.cache.clear();
      queueMicrotask(() => { if (this.initialized) this.render(); });
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['cropInset']) this.cache.clear();
    if (changes['cards']) {
      this.selected = this.cards.slice(0, 3).map((_, index) => index);
    }
    if (this.initialized) this.render();
  }

  ngOnDestroy() {
    this.initialized = false;
    this.generation++;
  }

  toggle(index: number) {
    this.selected = this.selected.includes(index)
      ? this.selected.filter(item => item !== index)
      : [...this.selected, index];
    this.render();
  }

  move(position: number, offset: number) {
    const target = position + offset;
    [this.selected[position], this.selected[target]] = [this.selected[target], this.selected[position]];
    this.render();
  }

  async render() {
    const generation = ++this.generation;
    this.status = this.selected.length ? 'loading' : 'empty';
    if (!this.selected.length) return;
    try {
      const images: HTMLImageElement[] = [];
      for (const index of this.selected) {
        const card = this.cards[index];
        const faces = [];
        if (this.side !== 'backs') faces.push(card.frontCardTemplateId);
        if (this.side !== 'fronts') faces.push(card.backCardTemplateId);
        for (const templateId of faces) {
          const key = card.id + '/' + templateId;
          let image = this.cache.get(key);
          if (!image) {
            const template = await this.templates.get(templateId);
            if (generation !== this.generation) return;
            if (!template) throw new Error('Missing card template');
            const preview = this.capture.createComponent(CardPreviewComponent);
            try {
              preview.setInput('cropInset', this.cropInset);
              preview.setInput('card', card);
              preview.setInput('template', template);
              preview.changeDetectorRef.detectChanges();
              const element: HTMLElement = preview.location.nativeElement;
              await Promise.all(Array.from(element.querySelectorAll('img'), img => img.decode()));
              await document.fonts.ready;
              if (generation !== this.generation) return;
              if (!element.offsetWidth || !element.offsetHeight) throw new Error('Empty card face');
              image = new Image();
              image.src = await preview.instance.toImageUrl();
              await image.decode();
              if (generation !== this.generation) return;
              this.cache.set(key, image);
            } finally {
              if (!preview.hostView.destroyed) preview.destroy();
            }
          }
          images.push(image);
        }
      }
      this.images = images;
      this.status = 'ready';
      this.redraw();
    } catch {
      if (generation === this.generation) this.status = 'error';
    }
  }

  redraw() {
    if (this.status === 'ready') drawShowcase(this.stage.nativeElement, this.images, this.style);
  }

  save() {
    this.stage.nativeElement.toBlob(blob => {
      if (blob) FileUtils.saveAs(blob, 'showcase.png');
      else this.status = 'error';
    }, 'image/png');
  }
}
