export const faqs = [
  [
    'Can I put any plant name on my tag?',
    'Yes. Search for a scientific name or enter your own. The second line is yours for a common name, cultivar, nickname, or memorial. We preserve your wording and show fit guidance before you add it to your bag.',
  ],
  [
    'What are the tags made from?',
    'The specified design uses two-color FDM printing: a black PETG base with raised yellow lettering, border, and illustration. Each plaque is 95 × 45 mm. Final production release depends on approval of the original CAD model and print settings.',
  ],
  [
    'How does the tag stay in the garden?',
    'The intended design uses a concealed rear recess for a 30 mm-wide garden staple. The original, physically validated Coupon E mounting geometry is required before manufacturing; the on-screen rear view is only a conceptual reference.',
  ],
  [
    'Can I order for my garden club or nursery?',
    'Absolutely. Use the garden club and bulk order form to tell us about your collection and quantities. Pricing and timing will be confirmed personally before any commitment.',
  ],
  [
    'Can I choose a different botanical illustration?',
    'Yes. We suggest a stylized illustration based on your plant’s taxonomy, and you can choose any illustration in the library. These are decorative representations, not diagnostic botanical drawings.',
  ],
  [
    'When will my order arrive?',
    'Production lead times, shipping destinations, and rates must be confirmed by the owner before checkout opens. Once an order ships, you can check its progress using your order reference and email address.',
  ],
];
export function FaqList({ limit }: { limit?: number }) {
  return (
    <div className="faq-list">
      {faqs.slice(0, limit).map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <span aria-hidden="true">+</span>
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
