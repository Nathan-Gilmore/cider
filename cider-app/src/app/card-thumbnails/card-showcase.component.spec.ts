import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { configureComponentTest } from '../../testing/component-test';
import { AssetsService } from '../data-services/services/assets.service';
import { CardTemplatesService } from '../data-services/services/card-templates.service';
import { LocalStorageService } from '../data-services/local-storage/local-storage.service';
import FileUtils from '../shared/utils/file-utils';
import { CardShowcaseComponent } from './card-showcase.component';

describe('Card showcase', () => {
  it('renders both faces in order and exports the displayed composition', async () => {
    await configureComponentTest();
    TestBed.overrideProvider(AssetsService, { useValue: { getAssetUrls: () => of({}) } });
    TestBed.overrideProvider(LocalStorageService, { useValue: { getRenderer: () => 'html-to-image' } });
    TestBed.overrideProvider(CardTemplatesService, { useValue: {
      get: async (id: number) => ({
        html: '<div class="face"></div>',
        css: '.face { width: 100px; height: 120px; background: ' + (id === 1 ? 'red' : 'blue') + '; }'
      })
    } });
    const fixture = TestBed.createComponent(CardShowcaseComponent);
    const component = fixture.componentInstance;
    fixture.componentRef.setInput('cards', [{ id: 7, name: 'Example', frontCardTemplateId: 1, backCardTemplateId: 2 }]);
    fixture.componentRef.setInput('side', 'both');
    fixture.detectChanges();
    await Promise.resolve();
    await component.render();
    expect(component.status).toBe('ready');
    const canvas: HTMLCanvasElement = fixture.nativeElement.querySelector('canvas');
    const pixel = (x: number) => Array.from(canvas.getContext('2d')!.getImageData(x, 60, 1, 1).data);
    expect(pixel(45)).toEqual([255, 0, 0, 255]);
    expect(pixel(130)).toEqual([0, 0, 255, 255]);
    component.style.reverse = true;
    component.redraw();
    expect(pixel(45)).toEqual([0, 0, 255, 255]);

    const saved = new Promise<Blob>(resolve => spyOn(FileUtils, 'saveAs').and.callFake(blob => resolve(blob)));
    component.save();
    const bitmap = await createImageBitmap(await saved);
    expect(bitmap.width).toBe(canvas.width);
    expect(bitmap.height).toBe(canvas.height);
    bitmap.close();
    component.toggle(0);
    expect(component.status).toBe('empty');
  });
});
