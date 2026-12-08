export interface ShowcaseStyle {
  arrangement: 'row' | 'fan';
  spacing: number;
  reflection: number;
  background: string;
  reverse: boolean;
}

export function drawShowcase(canvas: HTMLCanvasElement, images: HTMLImageElement[], style: ShowcaseStyle) {
  if (!images.length) return;
  const margin = Math.ceil(images[0].naturalHeight * 0.05);
  const faceHeight = images[0].naturalHeight;
  const fan = style.arrangement === 'fan';
  const direction = style.reverse ? -1 : 1;
  const fanStep = Math.min(12, 60 / Math.max(1, images.length - 1));
  let nextX = 0;
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
  const cards = images.map((image, index) => {
    const w = image.naturalWidth * faceHeight / image.naturalHeight * (fan ? 1 : 0.92);
    const transform = new DOMMatrix();
    if (fan) {
      const angle = direction * (index - (images.length - 1) / 2) * fanStep;
      transform.translateSelf(direction * nextX, faceHeight * 0.55);
      transform.rotateSelf(angle);
      transform.translateSelf(-w / 2, -faceHeight * 0.55);
    } else {
      transform.translateSelf(direction * nextX - (style.reverse ? w : 0), style.reverse ? -w * 0.1 : 0);
      transform.skewYSelf(direction * -Math.atan(0.1) * 180 / Math.PI);
    }
    nextX += w * style.spacing * (fan ? 0.26 : 1);
    const depth = style.reflection > 0 ? faceHeight * 0.28 : 0;
    for (const x of [0, w]) {
      for (const y of [-faceHeight, depth]) {
        const point = transform.transformPoint({ x, y });
        left = Math.min(left, point.x);
        right = Math.max(right, point.x);
        top = Math.min(top, point.y);
        bottom = Math.max(bottom, point.y);
      }
    }
    return { image, width: w, height: faceHeight, transform };
  });
  const width = Math.ceil(right - left + 2 * margin);
  const height = Math.ceil(bottom - top + 2 * margin);
  const ratio = Math.min(1, 16384 / width, 16384 / height, Math.sqrt(32000000 / (width * height)));
  canvas.width = Math.ceil(width * ratio);
  canvas.height = Math.ceil(height * ratio);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.scale(ratio, ratio);
  ctx.fillStyle = style.background;
  ctx.fillRect(0, 0, width, height);
  ctx.translate(margin - left, margin - top);
  for (const card of cards.reverse()) {
    const { image, width: w, height: h } = card;
    const { a, b, c, d, e, f } = card.transform;
    ctx.save();
    ctx.transform(a, b, c, d, e, f);
    if (style.reflection > 0) {
      const depth = h * 0.28;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, depth);
      ctx.clip();
      ctx.scale(1, -1);
      ctx.globalAlpha = style.reflection;
      ctx.drawImage(image, 0, -h, w, h);
      ctx.restore();
      const fade = ctx.createLinearGradient(0, 0, 0, depth);
      fade.addColorStop(0, style.background + '00');
      fade.addColorStop(1, style.background);
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, w, depth);
    }
    ctx.drawImage(image, 0, -h, w, h);
    ctx.restore();
  }
}
