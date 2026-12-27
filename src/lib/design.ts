import { z } from 'zod';
import { getIllustration, illustrationIds, artworkSnapshotSchema } from './illustrations';
export const UNIT_PRICE_CENTS = 1200;
export const DESIGN_VERSION = 1 as const;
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
export const configSchema = z
  .object({
    version: z.literal(1),
    line1: z
      .string()
      .min(1, 'Add a plant species or common name.')
      .max(60)
      .refine(
        (value) => !/[\r\n\u0000-\u001f\u007f]/.test(value),
        'Use one line of printable text.',
      ),
    line2: z
      .string()
      .min(1, 'Add a name for your plant.')
      .max(60)
      .refine(
        (value) => !/[\r\n\u0000-\u001f\u007f]/.test(value),
        'Use one line of printable text.',
      ),
    italicLine1: z.boolean(),
    illustrationId: z.string().min(1).max(80),
    illustrationSnapshot: artworkSnapshotSchema.optional(),
    quoteFormatting: z.boolean(),
    taxonomy: taxonomySchema.optional(),
  })
  .strict()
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
export const defaultDesign: DesignConfig = {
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
export type DesignIssue = {
  field: 'line1' | 'line2' | 'manufacturing';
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
export function assessDesign(design: DesignConfig): DesignIssue[] {
  const issues: DesignIssue[] = [];
  for (const [field, text, desired] of [
    ['line1', design.line1, 5.2],
    ['line2', formattedLine2(design), 4.8],
  ] as const) {
    if (!text.trim())
      issues.push({
        field,
        severity: 'error',
        message: 'Both lines need visible text.',
      });
    if (textFontSize(text, desired) < 3.2)
      issues.push({
        field,
        severity: 'error',
        message: 'This line is too long for the provisional legibility limit. Please shorten it.',
      });
  }
  if (design.taxonomy?.status !== 'accepted')
    issues.push({
      field: 'line1',
      severity: 'warning',
      message: 'Custom text is unverified. Please check the spelling before ordering.',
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
export function renderTagSvg(design: DesignConfig): string {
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
export const cartItemSchema = z.object({
  id: z.string().uuid(),
  design: configSchema,
  quantity: z.number().int().min(1).max(100),
});
export type CartItem = z.infer<typeof cartItemSchema>;
