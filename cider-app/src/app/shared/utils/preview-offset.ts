export function previewOffsetPx(value: number, unit: 'in' | 'px' | 'mm'): number {
  if (unit === 'in') return value * 300;
  if (unit === 'mm') return (value / 25.4) * 300;
  return value;
}
