import { Card } from '../../data-services/types/card.type';
import { DomSanitizer } from '@angular/platform-browser';
import { CardToHtmlPipe } from './template-to-html.pipe';

describe('TemplateToHtmlPipe', () => {
  it('create an instance', () => {
    const pipe = new CardToHtmlPipe({} as DomSanitizer);
    expect(pipe).toBeTruthy();
  });
  it('keeps grouped pseudo-element rules local to each thumbnail', () => {
    const sanitizer = jasmine.createSpyObj<DomSanitizer>('DomSanitizer', ['bypassSecurityTrustHtml']);
    sanitizer.bypassSecurityTrustHtml.and.callFake(html => html);
    const pipe = new CardToHtmlPipe(sanitizer);
    const grid = document.createElement('div');
    document.body.appendChild(grid);
    try {
      for (const [id, clip] of [['first', 'polygon(0 0, 100% 0, 50% 100%)'], ['second', 'none']]) {
        const preview = document.createElement('div');
        preview.className = `card-preview card-${id}`;
        const template = { id: 1, deckId: 1, name: id, html: '<div class="inner"></div>',
          css: `.outer::before, .inner:is(.inner, .other)::after { content: ""; clip-path: ${clip}; }` };
        preview.innerHTML = String(pipe.transform(template, {} as Card, {}, id));
        grid.appendChild(preview);
      }
      const plaques = grid.querySelectorAll('.inner');
      expect(getComputedStyle(plaques[0], '::after').clipPath).toContain('polygon(');
      expect(getComputedStyle(plaques[1], '::after').clipPath).toBe('none');
    } finally {
      grid.remove();
    }
  });
});
