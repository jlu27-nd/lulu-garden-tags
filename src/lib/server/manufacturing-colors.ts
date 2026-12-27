import { getDesignColors, type DesignConfig } from '@/lib/design';

/** Preserve the customer's exact color request without asserting filament availability. */
export function manufacturingColorRequests(
  items: ReadonlyArray<{ design: DesignConfig; quantity: number }>,
) {
  return items.map(({ design, quantity }, itemIndex) => {
    const colors = getDesignColors(design);
    return {
      itemIndex,
      designVersion: design.version,
      quantity,
      material: 'PETG' as const,
      base: { ...colors.base },
      raised: { ...colors.detail },
      availability: 'requires_confirmation' as const,
    };
  });
}
