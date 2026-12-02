import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import test from 'node:test';
import sharp from 'sharp';

test('los fondos tienen recortes móviles, WebP adaptativos y respaldo JPEG ligero', async () => {
  const variants = [
    [480, 600, 'webp', 35_000],
    [720, 900, 'webp', 65_000],
    [800, 450, 'webp', 50_000],
    [1280, 720, 'webp', 100_000],
    [480, 600, 'jpg', 45_000],
    [800, 450, 'jpg', 50_000],
  ];
  for (const motif of [
    'paper', 'reference', 'access', 'tide',
    'closing-home', 'closing-process', 'closing-example', 'closing-clinical', 'closing-access',
  ]) {
    for (const [width, height, extension, budget] of variants) {
      const file = `public/images/health-atmosphere-${motif}-${width}.${extension}`;
      const { size } = await stat(file);
      const image = await sharp(file).metadata();
      assert.ok(size < budget, `${file}: ${size} bytes, máximo ${budget}`);
      assert.equal(image.width, width, file);
      assert.equal(image.height, height, file);
      assert.equal(image.format, extension === 'jpg' ? 'jpeg' : 'webp', file);
    }
  }
});
