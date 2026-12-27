import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import {
  assessDesign,
  botanicalSegments,
  botanicalCapitalization,
  cartItemSchema,
  configSchema,
  defaultDesign,
  formattedLine2,
  freezeDesign,
  legacyDefaultDesign,
  getDesignColors,
  getTypography,
  getInitialDesign,
  colorContrast,
  PETG_REFERENCE_COLORS,
  renderTagSvg,
} from '../src/lib/design';
import {
  artworkSnapshotSchema,
  illustrations,
  recommendIllustration,
  type LibraryEntry,
} from '../src/lib/illustrations';
describe('reproducible garden tag designs', () => {
  it('freezes built-in artwork and renders the stored snapshot', () => {
    const saved = freezeDesign(defaultDesign);
    expect(saved.illustrationSnapshot?.id).toBe('fir');
    expect(saved.illustrationSnapshot?.paths).not.toBe(defaultDesign.illustrationSnapshot?.paths);
    const previous = {
      ...saved,
      illustrationSnapshot: { ...saved.illustrationSnapshot!, paths: ['M0 0L12 10'] },
    };
    expect(renderTagSvg(previous)).toContain('d="M0 0L12 10"');
  });
  it('renders precisely two text lines and the physical front color palette', () => {
    const svg = renderTagSvg(defaultDesign);
    expect(svg.match(/<text /g)).toHaveLength(2);
    expect(svg).toContain('viewBox="0 0 95 45"');
    expect(svg).toContain('#000000');
    expect(svg).toContain('#FFD600');
    expect(svg).toContain('Illustration; final details confirmed before production.');
    expect(svg).toBe(renderTagSvg(JSON.parse(JSON.stringify(defaultDesign))));
  });
  it('escapes personalized text without discarding punctuation or accents', () => {
    const design = { ...defaultDesign, line2: 'Élodie’s <garden> & roses' };
    const svg = renderTagSvg(design);
    expect(svg).toContain('Élodie’s &lt;garden&gt; &amp; roses');
    expect(svg).not.toContain('<garden>');
    expect(configSchema.parse(design).line2).toBe(design.line2);
  });
  it('preserves cultivar quotation marks unless explicitly requested', () => {
    const design = { ...defaultDesign, line2: "'Anna’s Hope'" };
    expect(formattedLine2(design)).toBe("'Anna’s Hope'");
    expect(formattedLine2({ ...design, quoteFormatting: true })).toBe('Anna’s Hope');
    expect(design.line2).toBe("'Anna’s Hope'");
    expect(formattedLine2({ ...design, line2: "O'Brien", quoteFormatting: true })).toBe("O'Brien");
  });
  it('suggests botanical capitalization without changing cultivar spelling', () => {
    expect(botanicalCapitalization('abies CONCOLOR')).toBe('Abies concolor');
    expect(botanicalCapitalization("rosa × HYBRIDA 'Étoile'")).toBe("Rosa × hybrida 'Étoile'");
  });
  it('keeps a cultivar upright while preserving hybrid notation', () => {
    expect(botanicalSegments("Rosa 'Peace'")).toEqual({
      scientific: 'Rosa',
      remainder: " 'Peace'",
    });
    expect(botanicalSegments("Rosa × hybrida 'Étoile'")).toEqual({
      scientific: 'Rosa × hybrida',
      remainder: " 'Étoile'",
    });
    const svg = renderTagSvg({
      ...defaultDesign,
      line1: "Acer palmatum 'Bloodgood'",
    });
    expect(svg).toContain('<tspan font-style="normal"> &apos;Bloodgood&apos;</tspan>');
  });
  it('rejects invisible and multiline text and blocks undersized lettering', () => {
    expect(configSchema.safeParse({ ...defaultDesign, line2: 'One\nTwo' }).success).toBe(false);
    expect(
      assessDesign({ ...defaultDesign, line2: ' ' }).some((issue) => issue.severity === 'error'),
    ).toBe(true);
    expect(assessDesign({ ...defaultDesign, line1: 'W'.repeat(40) })).toContainEqual(
      expect.objectContaining({ field: 'line1', severity: 'error' }),
    );
    expect(assessDesign(defaultDesign).filter((issue) => issue.severity === 'error')).toHaveLength(
      0,
    );
  });
  it('keeps legitimate manual botanical names orderable but visibly unverified', () => {
    const config = { ...defaultDesign, line1: 'A very special plant' };
    expect(configSchema.safeParse(config).success).toBe(true);
    expect(assessDesign(config)).toContainEqual(expect.objectContaining({ severity: 'warning' }));
  });
  it('validates stored cart quantities and configs', () => {
    const item = {
      id: '905384ab-713d-4775-baa2-9b809dd7b351',
      design: defaultDesign,
      quantity: 2,
    };
    expect(cartItemSchema.safeParse(item).success).toBe(true);
    expect(cartItemSchema.safeParse({ ...item, quantity: -1 }).success).toBe(false);
    expect(cartItemSchema.safeParse({ ...item, quantity: 1.5 }).success).toBe(false);
    expect(cartItemSchema.safeParse({ ...item, quantity: 101 }).success).toBe(false);
  });
});
describe('deterministic illustration hierarchy', () => {
  const custom: LibraryEntry = {
    id: 'custom-fern',
    label: 'Original lady fern',
    category: 'Foliage',
    species: ['Athyrium filix-femina'],
    genera: ['Athyrium'],
    families: ['Athyriaceae'],
    svg_path: 'M50 90L50 10',
  };
  it('includes every requested illustration category', () => {
    expect(illustrations).toHaveLength(24);
    expect(new Set(illustrations.map((item) => item.id)).size).toBe(24);
    expect(illustrations.every((item) => item.paths.length > 0)).toBe(true);
  });
  it('matches a genus before its more generic family', () => {
    expect(recommendIllustration({ genus: 'Abies', family: 'Pinaceae' })).toMatchObject({
      id: 'fir',
      level: 'genus',
    });
    expect(recommendIllustration({ family: 'Pinaceae' })).toMatchObject({
      id: 'pine',
      level: 'family',
    });
    expect(recommendIllustration(undefined, 'Flower')).toMatchObject({
      level: 'category',
    });
    expect(recommendIllustration({ scientificName: 'Unknown taxon' })).toMatchObject({
      id: 'leaf',
      level: 'fallback',
    });
  });
  it('uses admin species artwork before genus, family and fallback', () => {
    expect(
      recommendIllustration(
        { scientificName: 'Athyrium filix-femina', genus: 'Athyrium' },
        undefined,
        [custom],
      ),
    ).toMatchObject({ id: 'custom-fern', level: 'species' });
    expect(recommendIllustration({ genus: 'Athyrium' }, undefined, [custom])).toMatchObject({
      level: 'genus',
    });
    expect(recommendIllustration({ family: 'Athyriaceae' }, undefined, [custom])).toMatchObject({
      level: 'family',
    });
  });
  it('requires an artwork snapshot and forbids executable SVG markup', () => {
    expect(
      configSchema.safeParse({
        ...defaultDesign,
        illustrationId: 'custom-fern',
      }).success,
    ).toBe(false);
    const snapshot = {
      id: 'custom-fern',
      label: 'Original lady fern',
      category: 'Foliage',
      paths: [custom.svg_path],
    };
    const config = {
      ...defaultDesign,
      illustrationId: 'custom-fern',
      illustrationSnapshot: snapshot,
    };
    expect(configSchema.safeParse(config).success).toBe(true);
    expect(renderTagSvg(config)).toContain('M50 90L50 10');
    expect(
      artworkSnapshotSchema.safeParse({
        ...snapshot,
        paths: ['<script>alert(1)</script>'],
      }).success,
    ).toBe(false);
    expect(
      artworkSnapshotSchema.safeParse({
        ...snapshot,
        paths: ['M0 0" onload="alert(1)'],
      }).success,
    ).toBe(false);
  });
});

describe('versioned lettering and requested PETG colors', () => {
  it('preserves the original v1 proof byte-for-byte and reads legacy carts', () => {
    const config = JSON.parse(
      readFileSync(new URL('./fixtures/design-v1.json', import.meta.url), 'utf8'),
    );
    const svg = readFileSync(new URL('./fixtures/tag-v1.svg', import.meta.url), 'utf8');
    expect(configSchema.parse(config).version).toBe(1);
    expect(renderTagSvg(config)).toBe(svg);
    expect(getDesignColors(config).base.hex).toBe('#000000');
    expect(
      cartItemSchema.safeParse({
        id: '905384ab-713d-4775-baa2-9b809dd7b351',
        design: config,
        quantity: 1,
      }).success,
    ).toBe(true);
  });
  it('uses substantially larger, equal-sized text lines in new designs', () => {
    const current = getTypography(defaultDesign),
      previous = getTypography(legacyDefaultDesign);
    expect(defaultDesign.version).toBe(2);
    expect(current.line1).toBe(7.2);
    expect(current.line1).toBe(current.line2);
    expect(current.line1).toBeGreaterThan(previous.line1 * 1.3);
    expect(current.line2).toBeGreaterThan(previous.line2 * 1.4);
    const sizes = [...renderTagSvg(defaultDesign).matchAll(/font-size="([0-9.]+)"/g)].map((match) =>
      Number(match[1]),
    );
    expect(sizes).toEqual([7.2, 7.2]);
  });
  it('keeps paired lettering at a shared bounded size for longer text', () => {
    const typography = getTypography({ ...defaultDesign, line1: 'Acer palmatum cultivar' });
    expect(typography.line1).toBe(typography.line2);
    expect(typography.line1).toBeGreaterThanOrEqual(4.2);
    expect(typography.line1).toBeLessThan(7.2);
  });
  it('preserves requested colors, names, and custom intent in stored designs', () => {
    const design = {
      ...defaultDesign,
      colors: {
        base: { name: 'Custom <cream> & sage', hex: '#E6E1C8', kind: 'custom' as const },
        detail: { ...PETG_REFERENCE_COLORS[3] },
      },
    };
    const saved = freezeDesign(configSchema.parse(design));
    expect(JSON.parse(JSON.stringify(saved))).toMatchObject({ version: 2, colors: design.colors });
    const svg = renderTagSvg(saved);
    expect(svg).toContain('fill="#E6E1C8"');
    expect(svg).toContain('stroke="#234B35"');
    expect(svg).toContain('Custom &lt;cream&gt; &amp; sage');
    expect(svg).not.toContain('<cream>');
  });
  it('rejects invalid color attributes and exposes low-contrast guidance without blocking a preference', () => {
    expect(
      configSchema.safeParse({
        ...defaultDesign,
        colors: {
          ...defaultDesign.colors,
          base: { ...defaultDesign.colors.base, hex: 'red" onload="alert(1)' },
        },
      }).success,
    ).toBe(false);
    expect(colorContrast('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
    const design = {
      ...defaultDesign,
      colors: { base: { ...PETG_REFERENCE_COLORS[2] }, detail: { ...PETG_REFERENCE_COLORS[6] } },
    };
    expect(assessDesign(design)).toContainEqual(
      expect.objectContaining({ field: 'colors', severity: 'warning' }),
    );
    expect(configSchema.safeParse(design).success).toBe(true);
  });
  it('loads known palettes and safe personalization links without approving a design', () => {
    expect(
      getInitialDesign({
        palette: 'forest-ivory',
        line1: 'Acer palmatum',
        line2: 'Mum’s maple',
        illustration: 'maple',
      }),
    ).toMatchObject({
      version: 2,
      line1: 'Acer palmatum',
      line2: 'Mum’s maple',
      illustrationId: 'maple',
      colors: { base: { name: 'Forest' }, detail: { name: 'Ivory' } },
    });
    expect(
      getInitialDesign({ palette: 'unlisted', line1: 'a'.repeat(100), illustration: 'unknown' }),
    ).toMatchObject({
      line1: defaultDesign.line1,
      illustrationId: 'fir',
      colors: defaultDesign.colors,
    });
  });
});
