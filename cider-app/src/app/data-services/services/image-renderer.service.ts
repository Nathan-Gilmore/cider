import { Injectable } from '@angular/core';
import * as htmlToImage from 'html-to-image';
// @ts-ignore
import domToImageMore from 'dom-to-image-more';
import { LocalStorageService } from '../local-storage/local-storage.service';

export interface ImageRendererOptions {
    pixelRatio?: number;
    filter?: (node: HTMLElement) => boolean;
    onImageErrorHandler?: (error: any) => void;
    style?: any;
}

@Injectable({
    providedIn: 'root'
})
export class ImageRendererService {

    constructor(private localStorageService: LocalStorageService) { }

    public async toPng(node: HTMLElement, options?: ImageRendererOptions): Promise<string> {
        const renderer = this.localStorageService.getRenderer();
        console.log('Rendering with:', renderer);

        if (renderer === 'dom-to-image-more') {
            return domToImageMore.toPng(node, {
                filter: options?.filter,
                scale: options?.pixelRatio || 1,
                style: options?.style,
                onclone: (clone: HTMLElement) => this.embedStylesheetAssets(clone)
            });
        }

        const image = new Image();
        image.src = await this.embedSvgStylesheetAssets(await htmlToImage.toSvg(node, options));
        await image.decode();
        await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

        const ratio = options?.pixelRatio || window.devicePixelRatio || 1;
        const width = image.naturalWidth * ratio;
        const height = image.naturalHeight * ratio;
        const canvasScale = Math.min(1, 16384 / Math.max(width, height));
        const canvas = document.createElement('canvas');
        canvas.width = width * canvasScale;
        canvas.height = height * canvasScale;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Could not render the SVG snapshot to a canvas');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL();
    }

    private async embedSvgStylesheetAssets(svgUrl: string): Promise<string> {
        if (!svgUrl.includes('blob%3A')) return svgUrl;

        const separator = svgUrl.indexOf(',') + 1;
        const svg = decodeURIComponent(svgUrl.slice(separator));
        const svgDocument = new DOMParser().parseFromString(svg, 'image/svg+xml');
        if (!await this.embedStylesheetAssets(svgDocument)) return svgUrl;

        return svgUrl.slice(0, separator) + encodeURIComponent(new XMLSerializer().serializeToString(svgDocument));
    }

    private async embedStylesheetAssets(root: ParentNode): Promise<boolean> {
        // The renderers embed inline backgrounds but leave blob URLs in pseudo-element rules.
        const blobUrl = /url\(\s*(['"]?)(blob:[^'"\s)]+)\1\s*\)/gi;
        const pendingAssets = new Map<string, Promise<string | undefined>>();
        const styles = Array.from(root.querySelectorAll('style'));
        await Promise.all(styles.map(async style => {
            const css = style.textContent || '';
            const urls = new Set(Array.from(css.matchAll(blobUrl), match => match[2]));
            if (!urls.size) return;

            const assets = new Map(await Promise.all(Array.from(urls, async url => {
                if (!pendingAssets.has(url)) {
                    pendingAssets.set(url, this.readAssetDataUrl(url));
                }
                return [url, await pendingAssets.get(url)] as const;
            })));
            style.textContent = css.replace(blobUrl, (original, _quote, url) => {
                const asset = assets.get(url);
                return asset ? `url("${asset}")` : original;
            });
        }));
        return pendingAssets.size > 0;
    }

    private async readAssetDataUrl(url: string): Promise<string | undefined> {
        try {
            const response = await fetch(url);
            const asset = await response.blob();
            return await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result as string);
                reader.onerror = () => reject(reader.error);
                reader.readAsDataURL(asset);
            });
        } catch (error) {
            console.warn('Could not embed a stylesheet asset in the rendered image', error);
            return undefined;
        }
    }
}
