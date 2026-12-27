import { describe, expect, it } from 'vitest';
import { defaultDesign, legacyDefaultDesign, configSchema } from '../src/lib/design';
import { manufacturingColorRequests } from '../src/lib/server/manufacturing-colors';

describe('manufacturing color requests', () => {
  it('keeps the original black and yellow references for a saved version-one design', () => {
    const [request] = manufacturingColorRequests([{ design: legacyDefaultDesign, quantity: 2 }]);
    expect(request).toMatchObject({
      designVersion: 1,
      quantity: 2,
      material: 'PETG',
      base: { name: 'Black', hex: '#000000', kind: 'reference' },
      raised: { name: 'Yellow', hex: '#FFD600', kind: 'reference' },
      availability: 'requires_confirmation',
    });
  });

  it('preserves custom color names and exact hex references for each individual design', () => {
    const design = configSchema.parse({
      ...defaultDesign,
      colors: {
        base: { name: 'My sea-green PETG', hex: '#1A6B62', kind: 'custom' },
        detail: { name: 'Ivory', hex: '#F8F5EC', kind: 'reference' },
      },
    });
    const snapshots = manufacturingColorRequests([
      { design, quantity: 3 },
      { design: defaultDesign, quantity: 1 },
    ]);
    expect(snapshots[0]).toMatchObject({
      itemIndex: 0,
      designVersion: 2,
      quantity: 3,
      base: { name: 'My sea-green PETG', hex: '#1A6B62', kind: 'custom' },
      raised: { name: 'Ivory', hex: '#F8F5EC', kind: 'reference' },
      availability: 'requires_confirmation',
    });
    expect(snapshots[1].base.hex).toBe('#000000');
    expect(snapshots[1].raised.hex).toBe('#FFD600');
    expect(snapshots[1].itemIndex).toBe(1);
    if (design.version === 2) {
      snapshots[0].base.name = 'Changed after snapshot';
      expect(design.colors.base.name).toBe('My sea-green PETG');
    }
  });
});
