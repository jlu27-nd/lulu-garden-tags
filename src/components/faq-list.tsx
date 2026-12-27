export const faqs = [
  [
    'What can I put on my tag?',
    'Make both lines your own. Use a scientific or common plant name, then add a cultivar, nickname, memorial name, or another short detail. The preview helps you check the wording and fit before saving your design.',
  ],
  [
    'Can I choose the colors?',
    'Yes. Choose a PETG color for the plaque and another for the raised lettering, border, and illustration. Try a suggested pairing or request another shade. Color availability is confirmed before ordering; on-screen colors are a guide to the finished material.',
  ],
  [
    'What are the tags made from?',
    'The garden marker design uses two-color, 3D-printed PETG with raised lettering and details. Each arched plaque measures 95 × 45 mm—small enough to sit among your plants, with room for two clear lines of text.',
  ],
  [
    'How does the tag stay in the garden?',
    'The plaque is designed to attach to a garden staple using a concealed rear mount, keeping the front focused on your plant’s name. Mounting and hardware options will be confirmed when ordering opens.',
  ],
  [
    'Can I order for my garden club or nursery?',
    'We welcome inquiries from garden clubs, nurseries, community projects, and larger collections. Tell us the approximate number of tags, the plants you want to label, and any preferred colors or timing. We’ll confirm the details before you commit.',
  ],
  [
    'Can I choose a different botanical illustration?',
    'Yes. We suggest an illustration to suit your plant, and you can choose another from the library. The illustrations are simple, decorative interpretations, with the plant’s name remaining the main focus.',
  ],
  [
    'Which colors are easiest to read?',
    'A strong contrast between the base and lettering is a useful starting point. Try a dark plaque with pale or bright lettering, then compare it in the enlarged preview. Keep the wording short to give each line more room.',
  ],
  [
    'When can I order?',
    'Ordering is coming soon. You can design tags and save them in your bag now. Pricing, available colors, production timing, and shipping details will be confirmed before purchases begin.',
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
