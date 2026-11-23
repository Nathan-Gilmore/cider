import { LocalStorageService } from '../local-storage/local-storage.service';
import { ImageRendererService } from './image-renderer.service';

describe('ImageRendererService', () => {
    for (const renderer of ['html-to-image', 'dom-to-image-more']) {
        it(`preserves a project texture in a clipped pseudo-element with ${renderer}`, async () => {
            const settings = jasmine.createSpyObj<LocalStorageService>('LocalStorageService', ['getRenderer']);
            settings.getRenderer.and.returnValue(renderer);
            const service = new ImageRendererService(settings);
            const texture = document.createElement('canvas');
            texture.width = texture.height = 20;
            const textureContext = texture.getContext('2d')!;
            textureContext.fillStyle = 'red';
            textureContext.fillRect(0, 0, texture.width, texture.height);
            const textureBlob = await new Promise<Blob>(resolve => texture.toBlob(blob => resolve(blob!)));
            const textureUrl = URL.createObjectURL(textureBlob);
            const card = document.createElement('div');
            const plaque = document.createElement('div');
            const style = document.createElement('style');
            plaque.className = 'image-renderer-test-plaque';
            style.textContent = `
                .image-renderer-test-plaque { width: 20px; height: 20px; position: relative; }
                .image-renderer-test-plaque::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
                    background-image: url("${textureUrl}");
                }
            `;
            card.style.width = '20px';
            card.style.height = '20px';
            card.append(plaque, style);
            document.body.appendChild(card);

            try {
                const png = await service.toPng(card, { pixelRatio: 1, filter: node => node.localName !== 'style' });
                const image = new Image();
                image.src = png;
                await image.decode();
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d')!;
                context.drawImage(image, 0, 0);

                expect(Array.from(context.getImageData(10, 10, 1, 1).data)).toEqual([255, 0, 0, 255]);
                expect(context.getImageData(1, 1, 1, 1).data[3]).toBe(0);
            } finally {
                card.remove();
                URL.revokeObjectURL(textureUrl);
            }
        });
    }
});
