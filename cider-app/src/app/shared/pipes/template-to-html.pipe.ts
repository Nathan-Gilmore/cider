import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { CardTemplate } from 'src/app/data-services/types/card-template.type';
import { Card } from 'src/app/data-services/types/card.type';
import * as Handlebars from 'handlebars';

/**
 * Convert a card template into html
 */
@Pipe({
  name: 'cardToHtml',
  pure: true,
  standalone: false
})
export class CardToHtmlPipe implements PipeTransform {
  private static compiledTemplates = new Map<string, Handlebars.TemplateDelegate>();
  private static readonly MAX_CACHE_SIZE = 500;

  constructor(private domSanitizer: DomSanitizer) { }

  transform(template: CardTemplate, card: Card, assetUrls?: any, uuid?: string, version?: number): SafeHtml {

    if (!template || !card) {
      return '';
    }

    return this.safeHtmlAndStyle(card,
      this.renderSource(template.html, card, assetUrls),
      this.renderSource(template.css, card, assetUrls),
      uuid);
  }

  renderSource(htmlTemplate: string, card: Card, assetUrls?: any): string {
    if (!htmlTemplate) {
      return '';
    }

    let template = CardToHtmlPipe.compiledTemplates.get(htmlTemplate);
    if (!template) {
      if (CardToHtmlPipe.compiledTemplates.size >= CardToHtmlPipe.MAX_CACHE_SIZE) {
        CardToHtmlPipe.compiledTemplates.clear();
      }
      template = Handlebars.compile(htmlTemplate);
      CardToHtmlPipe.compiledTemplates.set(htmlTemplate, template);
    }


    try {
      return template({ card: card, assets: assetUrls });
    } catch (error) {
      return '';
    }
  }

  private safeHtmlAndStyle(card: Card, html: string, css: string, uuid?: string): SafeHtml {
    if (!html || !css) {
      return '';
    }
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css.replace(/\!important/g, ''));
    this.scopeRules(sheet.cssRules, `.card-preview.card-${uuid}`);
    const sanitizedStyle = Array.from(sheet.cssRules, rule => rule.cssText).join('\n');
    return this.domSanitizer.bypassSecurityTrustHtml(`${html}<style>${sanitizedStyle}</style>`);
  }

  private scopeRules(rules: CSSRuleList, scope: string): void {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        // Only top-level commas separate selectors. Functions and quoted attributes may contain commas.
        let depth = 0;
        const selector = rule.selectorText.replace(/\\[\s\S]|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[()[\],]/g, token => {
          if (token === '(' || token === '[') depth++;
          if (token === ')' || token === ']') depth--;
          return token === ',' && depth === 0 ? `, ${scope} ` : token;
        });
        rule.selectorText = `${scope} ${selector}`;
      } else if ('cssRules' in rule && !(rule instanceof CSSKeyframesRule)) {
        this.scopeRules((rule as CSSGroupingRule).cssRules, scope);
      }
    }
  }
}
