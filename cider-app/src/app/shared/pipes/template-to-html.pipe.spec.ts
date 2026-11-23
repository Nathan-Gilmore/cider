import { DomSanitizer } from '@angular/platform-browser';
import { CardToHtmlPipe } from './template-to-html.pipe';

describe('TemplateToHtmlPipe', () => {
  it('create an instance', () => {
    const pipe = new CardToHtmlPipe({} as DomSanitizer);
    expect(pipe).toBeTruthy();
  });
});
