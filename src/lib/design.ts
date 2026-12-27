import { z } from 'zod';
import { getIllustration, illustrationIds, artworkSnapshotSchema } from './illustrations';
export const UNIT_PRICE_CENTS = 1200;
export const DESIGN_VERSION = 2 as const;
export const petgColorSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Name this color.')
      .max(80)
      .refine((value) => !/[\u0000-\u001f\u007f]/.test(value), 'Use a printable color name.'),
    hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a six-digit hex color, such as #234B35.'),
    kind: z.enum(['reference', 'custom']),
  })
  .strict();
export type PetgColor = z.infer<typeof petgColorSchema>;
export const PETG_REFERENCE_COLORS: PetgColor[] = [
  { name: 'Black', hex: '#000000', kind: 'reference' },
  { name: 'Yellow', hex: '#FFD600', kind: 'reference' },
  { name: 'Ivory', hex: '#F8F5EC', kind: 'reference' },
  { name: 'Forest', hex: '#234B35', kind: 'reference' },
  { name: 'Sage', hex: '#A8B89A', kind: 'reference' },
  { name: 'Terracotta', hex: '#A34830', kind: 'reference' },
  { name: 'White', hex: '#FFFFFF', kind: 'reference' },
  { name: 'Ocean', hex: '#216276', kind: 'reference' },
  { name: 'Burgundy', hex: '#6C2D3F', kind: 'reference' },
  { name: 'Slate', hex: '#495861', kind: 'reference' },
];
export const COLOR_PALETTES = [
  {
    id: 'classic',
    label: 'Black & yellow',
    base: PETG_REFERENCE_COLORS[0],
    detail: PETG_REFERENCE_COLORS[1],
  },
  {
    id: 'forest-ivory',
    label: 'Forest & ivory',
    base: PETG_REFERENCE_COLORS[3],
    detail: PETG_REFERENCE_COLORS[2],
  },
  {
    id: 'ivory-forest',
    label: 'Ivory & forest',
    base: PETG_REFERENCE_COLORS[2],
    detail: PETG_REFERENCE_COLORS[3],
  },
  {
    id: 'terracotta-ivory',
    label: 'Terracotta & ivory',
    base: PETG_REFERENCE_COLORS[5],
    detail: PETG_REFERENCE_COLORS[2],
  },
];
export const taxonomySchema = z.object({
  originalInput: z.string().max(160),
  scientificName: z.string().max(160),
  acceptedName: z.string().max(160),
  genus: z.string().max(80),
  specificEpithet: z.string().max(80),
  family: z.string().max(80),
  taxonId: z.string().max(40),
  source: z.enum(['GBIF', 'manual']),
  confidence: z.number().min(0).max(100).nullable(),
  status: z.enum(['accepted', 'synonym', 'unverified']),
});
export type Taxonomy = z.infer<typeof taxonomySchema>;
const sharedDesignFields = {
  line1: z
    .string()
    .min(1, 'Add a plant species or common name.')
    .max(60)
    .refine((value) => !/[\r\n\u0000-\u001f\u007f]/.test(value), 'Use one line of printable text.'),
  line2: z
    .string()
    .min(1, 'Add a name for your plant.')
    .max(60)
    .refine((value) => !/[\r\n\u0000-\u001f\u007f]/.test(value), 'Use one line of printable text.'),
  italicLine1: z.boolean(),
  illustrationId: z.string().min(1).max(80),
  illustrationSnapshot: artworkSnapshotSchema.optional(),
  quoteFormatting: z.boolean(),
  taxonomy: taxonomySchema.optional(),
};
export const legacyConfigSchema = z
  .object({ version: z.literal(1), ...sharedDesignFields })
  .strict();
export const currentConfigSchema = z
  .object({
    version: z.literal(2),
    ...sharedDesignFields,
    colors: z.object({ base: petgColorSchema, detail: petgColorSchema }).strict(),
  })
  .strict();
export const configSchema = z
  .discriminatedUnion('version', [legacyConfigSchema, currentConfigSchema])
  .refine(
    (design) =>
      illustrationIds.some((id) => id === design.illustrationId) ||
      design.illustrationSnapshot?.id === design.illustrationId,
    {
      message: 'Custom illustrations require their approved artwork snapshot.',
      path: ['illustrationId'],
    },
  );
export type DesignConfig = z.infer<typeof configSchema>;
export type DesignConfigV2 = z.infer<typeof currentConfigSchema>;
export const legacyDefaultDesign: z.infer<typeof legacyConfigSchema> = {
  version: 1,
  line1: 'Abies concolor',
  line2: 'White fir',
  italicLine1: true,
  illustrationId: 'fir',
  illustrationSnapshot: { ...getIllustration('fir'), paths: [...getIllustration('fir').paths] },
  quoteFormatting: false,
  taxonomy: {
    originalInput: 'Abies concolor',
    scientificName: 'Abies concolor',
    acceptedName: 'Abies concolor',
    genus: 'Abies',
    specificEpithet: 'concolor',
    family: 'Pinaceae',
    taxonId: '',
    source: 'manual',
    confidence: null,
    status: 'unverified',
  },
};
export const defaultDesign: DesignConfigV2 = {
  ...legacyDefaultDesign,
  version: 2,
  colors: { base: { ...PETG_REFERENCE_COLORS[0] }, detail: { ...PETG_REFERENCE_COLORS[1] } },
};
export function getDesignColors(design: DesignConfig) {
  return design.version === 2
    ? design.colors
    : { base: PETG_REFERENCE_COLORS[0], detail: PETG_REFERENCE_COLORS[1] };
}
export function colorContrast(base: string, detail: string) {
  const luminance = (hex: string) => {
    const c = [1, 3, 5]
      .map((index) => parseInt(hex.slice(index, index + 2), 16) / 255)
      .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
    return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  };
  const a = luminance(base),
    b = luminance(detail);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export function getInitialDesign(
  params: Record<string, string | string[] | undefined>,
): DesignConfigV2 {
  const value = (key: string) =>
    typeof params[key] === 'string' ? (params[key] as string) : undefined;
  const palette = COLOR_PALETTES.find((item) => item.id === value('palette')) ?? COLOR_PALETTES[0];
  const line1 = value('line1'),
    line2 = value('line2'),
    illustration = value('illustration');
  const validLine = (text?: string) =>
    text !== undefined &&
    text.length > 0 &&
    text.length <= 60 &&
    !/[\u0000-\u001f\u007f]/.test(text);
  const artwork = illustrationIds.some((id) => id === illustration)
    ? getIllustration(illustration!)
    : getIllustration(defaultDesign.illustrationId);
  return currentConfigSchema.parse({
    ...defaultDesign,
    colors: { base: palette.base, detail: palette.detail },
    line1: validLine(line1) ? line1 : defaultDesign.line1,
    line2: validLine(line2) ? line2 : defaultDesign.line2,
    illustrationId: artwork.id,
    illustrationSnapshot: { ...artwork, paths: [...artwork.paths] },
    taxonomy: line1
      ? {
          ...defaultDesign.taxonomy!,
          originalInput: validLine(line1) ? line1 : defaultDesign.line1,
          scientificName: validLine(line1) ? line1 : defaultDesign.line1,
          status: 'unverified',
          source: 'manual',
          taxonId: '',
          confidence: null,
        }
      : defaultDesign.taxonomy,
  });
}
export type DesignIssue = {
  field: 'line1' | 'line2' | 'manufacturing' | 'colors';
  severity: 'error' | 'warning';
  message: string;
};
export function formattedLine2(design: Pick<DesignConfig, 'line2' | 'quoteFormatting'>) {
  if (!design.quoteFormatting) return design.line2;
  const value = design.line2;
  const pairs: Record<string, string> = {
    "'": "'",
    '"': '"',
    '‘': '’',
    '“': '”',
  };
  return value.length > 2 && pairs[value[0]] === value.at(-1) ? value.slice(1, -1) : value;
}
export function estimatedTextWidth(text: string, fontSize: number) {
  return (
    [...text].reduce(
      (sum, char) =>
        sum +
        (/[ilI.,'’!|]/.test(char)
          ? 0.29
          : /[MW@%]/.test(char)
            ? 0.91
            : /\s/.test(char)
              ? 0.33
              : 0.58),
      0,
    ) * fontSize
  );
}
export function textFontSize(text: string, desired: number) {
  return Math.min(desired, 52 / Math.max(estimatedTextWidth(text, 1), 1));
}
export function getTypography(design: DesignConfig) {
  if (design.version === 1)
    return {
      line1: Math.max(3.2, textFontSize(design.line1, 5.2)),
      line2: Math.max(3.2, textFontSize(formattedLine2(design), 4.8)),
    };
  const longest = Math.max(
    estimatedTextWidth(design.line1, 1),
    estimatedTextWidth(formattedLine2(design), 1),
    1,
  );
  const size = Math.max(4.2, Math.min(7.2, 61 / longest));
  return { line1: size, line2: size };
}
export function assessDesign(design: DesignConfig): DesignIssue[] {
  const issues: DesignIssue[] = [];
  for (const [field, text, desired] of [
    ['line1', design.line1, 5.2],
    ['line2', formattedLine2(design), 4.8],
  ] as const) {
    if (!text.trim())
      issues.push({ field, severity: 'error', message: 'Both lines need visible text.' });
    const tooLong =
      design.version === 1 ? textFontSize(text, desired) < 3.2 : estimatedTextWidth(text, 4.2) > 61;
    if (tooLong)
      issues.push({
        field,
        severity: 'error',
        message: 'Please shorten this line so your lettering stays clear and easy to read.',
      });
  }
  if (design.taxonomy?.status !== 'accepted')
    issues.push({
      field: 'line1',
      severity: 'warning',
      message: 'Please check this name and its spelling before ordering.',
    });
  const colors = getDesignColors(design);
  if (colorContrast(colors.base.hex, colors.detail.hex) < 4.5)
    issues.push({
      field: 'colors',
      severity: 'warning',
      message:
        'These colors have low contrast. A darker base with light lettering, or the reverse, will be easier to read.',
    });
  return issues;
}
export const escapeXml = (value: string) =>
  value.replace(
    /[<>&"']/g,
    (char) =>
      ({
        '<': '&lt;',
        '>': '&gt;',
        '&': '&amp;',
        '"': '&quot;',
        "'": '&apos;',
      })[char]!,
  );
export function botanicalSegments(text: string) {
  // Cultivar names remain upright, including genus-only cultivar labels.
  const cultivarIndex = text.search(/\s['"‘“]/u);
  const botanical = cultivarIndex >= 0 ? text.slice(0, cultivarIndex) : text;
  const cultivar = cultivarIndex >= 0 ? text.slice(cultivarIndex) : '';
  const match = botanical.match(/^(×?\s*[\p{L}][\p{L}.-]*(?:\s+×)?\s+[\p{L}][\p{L}.-]*)(.*)$/u);
  return match
    ? { scientific: match[1], remainder: match[2] + cultivar }
    : { scientific: botanical, remainder: cultivar };
}
/** A suggestion only: never apply this without the customer's explicit choice. */
export function botanicalCapitalization(text: string) {
  const { scientific, remainder } = botanicalSegments(text);
  let word = 0;
  return (
    scientific.replace(/[\p{L}][\p{L}.-]*/gu, (value) => {
      word += 1;
      return word === 1
        ? value[0].toLocaleUpperCase() + value.slice(1).toLocaleLowerCase()
        : word === 2
          ? value.toLocaleLowerCase()
          : value;
    }) + remainder
  );
}
/** Freeze the artwork actually approved in the preview, including built-in icons. */
export function freezeDesign(design: DesignConfig): DesignConfig {
  const artwork =
    design.illustrationSnapshot?.id === design.illustrationId
      ? design.illustrationSnapshot
      : getIllustration(design.illustrationId);
  return configSchema.parse({
    ...design,
    illustrationSnapshot: {
      id: artwork.id,
      label: artwork.label,
      category: artwork.category,
      paths: [...artwork.paths],
    },
  });
}
function renderTagSvgV1(design: z.infer<typeof legacyConfigSchema>): string {
  const line2 = formattedLine2(design),
    segments = botanicalSegments(design.line1),
    font1 = Math.max(3.2, textFontSize(design.line1, 5.2)),
    font2 = Math.max(3.2, textFontSize(line2, 4.8));
  const illustration =
    design.illustrationSnapshot?.id === design.illustrationId
      ? design.illustrationSnapshot
      : getIllustration(design.illustrationId);
  // Approximate visual front only. No mounting channel or production CAD is generated here.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 95 45" width="95mm" height="45mm" role="img" aria-label="Garden tag: ${escapeXml(design.line1)}, ${escapeXml(line2)}"><title>${escapeXml(design.line1)} — ${escapeXml(line2)}</title><desc>Development rendering. 95 by 45 millimeters. Black plaque, yellow raised lettering and ${escapeXml(illustration.label)} illustration. Approximate front geometry.</desc><path d="M3 45Q0 45 0 42V16Q0 9 10 7Q47.5 -6 85 7Q95 9 95 16V42Q95 45 92 45Z" fill="#000000"/><path d="M5 41.8Q3.2 41.8 3.2 40V16Q3.2 12 11 10Q47.5 -2 84 10Q91.8 12 91.8 16V40Q91.8 41.8 90 41.8Z" fill="none" stroke="#FFD600" stroke-width=".8"/><g transform="translate(5 9) scale(.30)" fill="none" stroke="#FFD600" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${illustration.paths.map((path) => `<path d="${escapeXml(path)}"/>`).join('')}</g><g fill="#FFD600" font-family="Arial, Helvetica, sans-serif" text-anchor="middle"><text x="61" y="23" font-size="${font1.toFixed(3)}" >${design.italicLine1 ? `<tspan font-style="italic">${escapeXml(segments.scientific)}</tspan><tspan font-style="normal">${escapeXml(segments.remainder)}</tspan>` : escapeXml(design.line1)}</text><text x="61" y="32" font-size="${font2.toFixed(3)}" font-weight="600">${escapeXml(line2)}</text></g></svg>`;
}
export function renderTagSvg(design: DesignConfig): string {
  if (design.version === 1) return renderTagSvgV1(design);
  const line2 = formattedLine2(design),
    segments = botanicalSegments(design.line1),
    font = getTypography(design).line1.toFixed(3);
  const illustration =
    design.illustrationSnapshot?.id === design.illustrationId
      ? design.illustrationSnapshot
      : getIllustration(design.illustrationId);
  const { base, detail } = getDesignColors(design);
  // Version 2 front remains an illustrative layout until validated CAD/font assets are supplied.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 95 45" width="95mm" height="45mm" role="img" aria-label="Garden tag: ${escapeXml(design.line1)}, ${escapeXml(line2)}"><title>${escapeXml(design.line1)} — ${escapeXml(line2)}</title><desc>Illustration; final details confirmed before production. 95 by 45 millimeters. ${escapeXml(base.name)} base, ${escapeXml(detail.name)} raised lettering and ${escapeXml(illustration.label)} illustration. Color availability requires confirmation.</desc><metadata>Renderer v2: approximate front geometry. Not production-validated CAD; mounting geometry is not generated.</metadata><path d="M3 45Q0 45 0 42V16Q0 9 10 7Q47.5 -6 85 7Q95 9 95 16V42Q95 45 92 45Z" fill="${escapeXml(base.hex)}"/><path d="M5 41.8Q3.2 41.8 3.2 40V16Q3.2 12 11 10Q47.5 -2 84 10Q91.8 12 91.8 16V40Q91.8 41.8 90 41.8Z" fill="none" stroke="${escapeXml(detail.hex)}" stroke-width=".8"/><g transform="translate(6 13) scale(.20 .24)" fill="none" stroke="${escapeXml(detail.hex)}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${illustration.paths.map((path) => `<path d="${escapeXml(path)}"/>`).join('')}</g><g fill="${escapeXml(detail.hex)}" font-family="Arial, Helvetica, sans-serif" text-anchor="middle" font-weight="600"><text x="57.5" y="22" font-size="${font}">${design.italicLine1 ? `<tspan font-style="italic">${escapeXml(segments.scientific)}</tspan><tspan font-style="normal">${escapeXml(segments.remainder)}</tspan>` : escapeXml(design.line1)}</text><text x="57.5" y="34" font-size="${font}">${escapeXml(line2)}</text></g></svg>`;
}
export const cartItemSchema = z.object({
  id: z.string().uuid(),
  design: configSchema,
  quantity: z.number().int().min(1).max(100),
});
export type CartItem = z.infer<typeof cartItemSchema>;
