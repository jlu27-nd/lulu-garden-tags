'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { TagPreview } from './tag-preview';
import { defaultDesign, COLOR_PALETTES } from '@/lib/design';
import { BotanicalBranch } from './garden-scene';
export function ProductPortrait({ compact = false }: { compact?: boolean }) {
  const [selected, setSelected] = useState('classic');
  const palette = COLOR_PALETTES.find((item) => item.id === selected) ?? COLOR_PALETTES[0];
  return (
    <div className={`product-portrait ${compact ? 'portrait-compact' : ''}`}>
      <div className="portrait-stage">
        <div className="portrait-paper" />
        <BotanicalBranch className="portrait-botanical" />
        <div className="portrait-label">
          <span>PERSONALIZED GARDEN TAG</span>
          <span>95 × 45 mm</span>
        </div>
        <div className="portrait-marker">
          <TagPreview
            design={{ ...defaultDesign, colors: { base: palette.base, detail: palette.detail } }}
          />
        </div>
        <div className="portrait-base-note">
          <span>Raised lettering & border</span>
          <span>Product illustration</span>
        </div>
      </div>
      <div className="portrait-options">
        <div className="portrait-option-heading">
          <span>Try a color combination</span>
          <span aria-live="polite">
            {palette.base.name} + {palette.detail.name}
          </span>
        </div>
        <div className="portrait-color-row">
          <div
            className="portrait-swatches"
            role="group"
            aria-label="Preview tag color combinations"
          >
            {COLOR_PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-label={`${p.base.name} plaque with ${p.detail.name} lettering`}
                aria-pressed={selected === p.id}
                onClick={() => setSelected(p.id)}
                className={`paired-swatch ${selected === p.id ? 'is-selected' : ''}`}
                title={p.label}
              >
                <span style={{ background: p.base.hex }} />
                <span style={{ background: p.detail.hex }} />
                {selected === p.id && <Check className="swatch-check" size={13} />}
              </button>
            ))}
          </div>
          <Link href={`/design?palette=${palette.id}`} className="portrait-customize">
            Personalize this tag <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
