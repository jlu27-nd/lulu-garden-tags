'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Info,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  ZoomIn,
  X,
} from 'lucide-react';
import {
  assessDesign,
  botanicalCapitalization,
  configSchema,
  defaultDesign,
  formattedLine2,
  renderTagSvg,
  taxonomySchema,
  type DesignConfigV2,
  type PetgColor,
  PETG_REFERENCE_COLORS,
  COLOR_PALETTES,
  colorContrast,
  petgColorSchema,
  type Taxonomy,
} from '@/lib/design';
import {
  illustrations,
  recommendIllustration,
  libraryEntrySchema,
  type LibraryEntry,
} from '@/lib/illustrations';
import { TagPreview } from './tag-preview';
import { useCart } from './cart-provider';
import styles from './configurator.module.css';
const currency = (cents: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
export function Configurator({
  initialDesign = defaultDesign,
}: {
  initialDesign?: DesignConfigV2;
}) {
  const [design, setDesign] = useState<DesignConfigV2>(initialDesign),
    [query, setQuery] = useState(initialDesign.line1),
    [results, setResults] = useState<Taxonomy[]>([]),
    [searchEnabled, setSearchEnabled] = useState(false),
    [open, setOpen] = useState(false),
    [active, setActive] = useState(-1),
    [loading, setLoading] = useState(false),
    [lookupMessage, setLookupMessage] = useState(''),
    [pending, setPending] = useState<Taxonomy | null>(null),
    [commonName, setCommonName] = useState(false),
    [quantity, setQuantity] = useState(1),
    [view, setView] = useState<'front' | 'large' | 'size' | 'rear'>('front'),
    [approved, setApproved] = useState(false),
    [added, setAdded] = useState(false),
    [matchLabel, setMatchLabel] = useState('A simple botanical illustration'),
    [showAll, setShowAll] = useState(false),
    [library, setLibrary] = useState<LibraryEntry[]>([]);
  const cart = useCart(),
    inputRef = useRef<HTMLInputElement>(null),
    enlargedDialogRef = useRef<HTMLDialogElement>(null),
    enlargedTriggerRef = useRef<HTMLButtonElement>(null),
    dialogOpenerRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (view !== 'large') return;
    const dialog = enlargedDialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, [view]);
  const issues = assessDesign(design),
    errors = issues.filter((issue) => issue.severity === 'error');
  const validColors =
    petgColorSchema.safeParse(design.colors.base).success &&
    petgColorSchema.safeParse(design.colors.detail).success;
  if (!validColors)
    errors.push({
      field: 'colors',
      severity: 'error',
      message: 'Give each color a name and a valid six-digit hex color.',
    });
  const contrast = validColors
    ? colorContrast(design.colors.base.hex, design.colors.detail.hex)
    : null;
  const allIllustrations = [
    ...illustrations,
    ...library.map((item) => ({ ...item, paths: [item.svg_path] })),
  ];
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/illustrations', { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        const parsed = libraryEntrySchema.array().safeParse(data.illustrations);
        if (parsed.success) setLibrary(parsed.data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  function snapshot(id: string) {
    const item = library.find((entry) => entry.id === id);
    const builtin = illustrations.find((entry) => entry.id === id);
    if (builtin) return { ...builtin, paths: [...builtin.paths] };
    return item
      ? {
          id: item.id,
          label: item.label,
          category: item.category,
          paths: [item.svg_path],
        }
      : undefined;
  }
  function change(patch: Partial<DesignConfigV2>) {
    setDesign((current) => ({ ...current, ...patch }));
    setApproved(false);
    setAdded(false);
  }
  useEffect(() => {
    if (!searchEnabled || query.trim().length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setLookupMessage('');
      try {
        const response = await fetch(`/api/taxonomy?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok)
          throw new Error(data.error ?? 'Search is unavailable. You can enter a name manually.');
        const parsed = taxonomySchema.array().safeParse(data.results);
        setResults(parsed.success ? parsed.data : []);
        setOpen(true);
        setActive(-1);
        if (!data.results?.length)
          setLookupMessage('No matching species found. You can use your own text.');
      } catch (error) {
        if (!controller.signal.aborted) {
          setResults([]);
          setLookupMessage(
            error instanceof Error
              ? error.message
              : 'Search is unavailable. Manual entry remains available.',
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchEnabled]);
  function applyTaxon(taxon: Taxonomy, useAccepted = false) {
    const recommendation = recommendIllustration(taxon, undefined, library);
    setMatchLabel(
      recommendation.level === 'species'
        ? 'Recommended for this plant'
        : recommendation.level === 'genus'
          ? 'A botanical match for this genus'
          : 'A botanical style for your plant',
    );
    setQuery(taxon.scientificName);
    setSearchEnabled(false);
    setOpen(false);
    setPending(null);
    change({
      taxonomy: taxon,
      line1: commonName ? design.line1 : useAccepted ? taxon.acceptedName : taxon.scientificName,
      illustrationId: recommendation.id,
      illustrationSnapshot: snapshot(recommendation.id),
      italicLine1: !commonName,
    });
  }
  function chooseTaxon(taxon: Taxonomy) {
    if (taxon.status === 'synonym') {
      setPending(taxon);
      setOpen(false);
    } else applyTaxon(taxon);
  }
  function changeQuery(value: string) {
    setQuery(value);
    setSearchEnabled(true);
    setOpen(true);
    setPending(null);
    change({
      ...(!commonName ? { line1: value } : {}),
      taxonomy: {
        originalInput: value,
        scientificName: value,
        acceptedName: '',
        genus: '',
        specificEpithet: '',
        family: '',
        taxonId: '',
        source: 'manual',
        confidence: null,
        status: 'unverified',
      },
    });
  }
  function chooseIllustration(id: string) {
    change({ illustrationId: id, illustrationSnapshot: snapshot(id) });
    setMatchLabel('Chosen by you');
  }
  function openEnlarged(trigger: HTMLButtonElement) {
    dialogOpenerRef.current = trigger;
    setView('large');
  }
  function downloadProof() {
    const blob = new Blob([renderTagSvg(design)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob),
      link = document.createElement('a');
    link.href = url;
    link.download = 'lulu-garden-tag-proof.svg';
    link.click();
    URL.revokeObjectURL(url);
  }
  function addToCart() {
    const parsed = configSchema.safeParse(design);
    if (!parsed.success || errors.length || !approved) return;
    setAdded(cart.addItem(parsed.data, quantity));
  }
  return (
    <div className={styles.page} data-ready={cart.ready}>
      <div className={styles.breadcrumb}>
        <Link href="/">Home</Link>
        <span>/</span>
        <span>Design your tag</span>
      </div>
      <header className={styles.intro}>
        <p className="eyebrow">Personalized garden markers</p>
        <h1>Design your garden tag</h1>
        <p>
          Enter your plant names, choose a botanical illustration, and select your plaque and
          lettering colors.
        </p>
      </header>
      <div className={styles.layout}>
        <fieldset
          className={styles.form}
          aria-label="Customize your garden tag"
          disabled={!cart.ready}
          aria-busy={!cart.ready}
        >
          <div className={styles.section}>
            <div className={styles.sectionHeading}>
              <span className={styles.number}>01</span>
              <div>
                <h2>Enter your plant names</h2>
                <p>Choose the text for each line.</p>
              </div>
            </div>
            <label className={styles.label} htmlFor="species">
              Plant species <span>Line 1</span>
            </label>
            <div className={styles.combobox}>
              <Search size={18} aria-hidden="true" />
              <input
                id="species"
                ref={inputRef}
                value={query}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={open && results.length > 0}
                aria-controls={open && results.length > 0 ? 'species-results' : undefined}
                aria-activedescendant={active >= 0 && open ? `species-option-${active}` : undefined}
                aria-describedby="species-help"
                maxLength={100}
                autoComplete="off"
                onChange={(event) => changeQuery(event.target.value)}
                onFocus={() => {
                  if (results.length) setOpen(true);
                }}
                onBlur={() => {
                  setTimeout(() => setOpen(false), 150);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    setOpen(true);
                    setActive((current) => Math.min(current + 1, results.length - 1));
                  } else if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    setActive((current) => Math.max(current - 1, 0));
                  } else if (event.key === 'Escape') setOpen(false);
                  else if (event.key === 'Enter' && open && active >= 0) {
                    event.preventDefault();
                    chooseTaxon(results[active]);
                  }
                }}
              />
              <ChevronDown size={17} aria-hidden="true" />
            </div>
            <p id="species-help" className={styles.help}>
              Search by botanical or common name, or type your own.
            </p>
            {open && results.length > 0 && (
              <ul
                id="species-results"
                role="listbox"
                aria-label="Botanical species"
                className={styles.results}
              >
                {results.map((taxon, index) => (
                  <li
                    id={`species-option-${index}`}
                    key={taxon.taxonId}
                    role="option"
                    aria-selected={active === index}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => chooseTaxon(taxon)}
                    className={active === index ? styles.active : ''}
                  >
                    <span>
                      <i>{taxon.scientificName}</i>
                      <small>
                        {taxon.family} ·{' '}
                        {taxon.status === 'synonym'
                          ? 'Alternative botanical name'
                          : 'Botanical name'}
                      </small>
                    </span>
                    <ArrowRight size={16} />
                  </li>
                ))}
              </ul>
            )}
            <div className={styles.lookupStatus} aria-live="polite">
              {loading
                ? 'Searching botanical records…'
                : lookupMessage ||
                  (design.taxonomy?.status === 'accepted'
                    ? 'Botanical name selected. Please check your spelling.'
                    : 'Please check this name. Your own wording is welcome.')}
            </div>
            {!commonName && botanicalCapitalization(query) !== query && (
              <button
                type="button"
                className={styles.textButton}
                onClick={() => changeQuery(botanicalCapitalization(query))}
              >
                Use botanical capitalization: {botanicalCapitalization(query)}
              </button>
            )}
            {pending && (
              <div className={styles.notice}>
                <strong>This plant has another botanical name.</strong>
                <p>
                  GBIF lists <i>{pending.acceptedName}</i> as the accepted name. Choose the wording
                  you want on your tag.
                </p>
                <div className={styles.smallActions}>
                  <button type="button" onClick={() => applyTaxon(pending, false)}>
                    Keep {pending.scientificName}
                  </button>
                  <button type="button" onClick={() => applyTaxon(pending, true)}>
                    Use accepted name
                  </button>
                </div>
              </div>
            )}
            <label className={styles.checkbox}>
              <input
                type="checkbox"
                checked={commonName}
                onChange={(event) => {
                  setCommonName(event.target.checked);
                  change({
                    italicLine1: !event.target.checked,
                    ...(!event.target.checked ? { line1: query } : {}),
                  });
                }}
              />
              <span>
                Use a common name on line 1 <small>Upright type for easier reading</small>
              </span>
            </label>
            {commonName && (
              <>
                <label className={styles.label} htmlFor="common-name">
                  Displayed common name
                </label>
                <input
                  className={styles.input}
                  id="common-name"
                  value={design.line1}
                  maxLength={60}
                  onChange={(event) => change({ line1: event.target.value })}
                />
              </>
            )}
            <label className={styles.label} htmlFor="plant-name">
              Plant name <span>Line 2</span>
            </label>
            <input
              className={styles.input}
              id="plant-name"
              value={design.line2}
              maxLength={60}
              onChange={(event) => change({ line2: event.target.value })}
              aria-describedby="plant-name-help"
            />
            <p id="plant-name-help" className={styles.help}>
              A common name, cultivar, nickname, or a meaningful dedication.
            </p>
            <label className={styles.checkbox}>
              <input
                type="checkbox"
                checked={design.quoteFormatting}
                onChange={(event) => change({ quoteFormatting: event.target.checked })}
              />
              <span>
                Remove enclosing cultivar quotation marks{' '}
                <small>Optional; your original wording is preserved</small>
              </span>
            </label>
          </div>
          <div className={styles.section}>
            <div className={styles.sectionHeading}>
              <span className={styles.number}>02</span>
              <div>
                <h2>Choose an illustration</h2>
                <p>Select a botanical drawing for your tag.</p>
              </div>
            </div>
            <div className={styles.illustrations} role="group" aria-label="Botanical illustration">
              {(showAll ? allIllustrations : allIllustrations.slice(0, 8)).map((illustration) => (
                <button
                  type="button"
                  key={illustration.id}
                  aria-pressed={design.illustrationId === illustration.id}
                  className={`${styles.illustration} ${design.illustrationId === illustration.id ? styles.selected : ''}`}
                  onClick={() => chooseIllustration(illustration.id)}
                >
                  <svg viewBox="0 0 100 100" aria-hidden="true">
                    <g
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {illustration.paths.map((path, index) => (
                        <path key={index} d={path} />
                      ))}
                    </g>
                  </svg>
                  <span>{illustration.label}</span>
                  {design.illustrationId === illustration.id && (
                    <Check size={13} className={styles.selectionCheck} />
                  )}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={styles.textButton}
              onClick={() => setShowAll((value) => !value)}
              aria-expanded={showAll}
            >
              {showAll
                ? 'Show fewer illustrations'
                : `Explore all ${allIllustrations.length} illustrations`}
              <ChevronDown size={15} />
            </button>
            <p className={styles.help}>
              <Check size={13} aria-hidden="true" /> {matchLabel}. A decorative illustration, not an
              identification guide.
            </p>
          </div>
          <div className={styles.section}>
            <div className={styles.sectionHeading}>
              <span className={styles.number}>03</span>
              <div>
                <h2>Choose your colors</h2>
                <p>Select your plaque and raised-detail colors.</p>
              </div>
            </div>
            <div
              className={styles.palettePresets}
              role="group"
              aria-label="High-contrast color pairings"
            >
              {COLOR_PALETTES.map((palette) => (
                <button
                  key={palette.id}
                  type="button"
                  aria-pressed={
                    design.colors.base.hex === palette.base.hex &&
                    design.colors.detail.hex === palette.detail.hex
                  }
                  onClick={() =>
                    change({ colors: { base: { ...palette.base }, detail: { ...palette.detail } } })
                  }
                >
                  <span className={styles.pairSwatch} aria-hidden="true">
                    <i style={{ backgroundColor: palette.base.hex }} />
                    <i style={{ backgroundColor: palette.detail.hex }} />
                  </span>
                  {palette.label}
                </button>
              ))}
            </div>
            <ColorChoice
              side="base"
              color={design.colors.base}
              onChange={(color) => change({ colors: { ...design.colors, base: color } })}
            />
            <ColorChoice
              side="detail"
              color={design.colors.detail}
              onChange={(color) => change({ colors: { ...design.colors, detail: color } })}
            />
            {contrast !== null && contrast < 4.5 && (
              <p className={styles.colorWarning} role="status">
                <Info size={16} />
                These colors have low contrast. Choose one light and one dark color for easier
                reading.
              </p>
            )}
            <p className={styles.help}>
              Color availability is confirmed before production; screen colors are a guide.
            </p>
          </div>
          <div className={styles.section}>
            <div className={styles.sectionHeading}>
              <span className={styles.number}>04</span>
              <div>
                <h2>Review your design</h2>
                <p>Check the text, illustration, and colors before saving.</p>
              </div>
            </div>
            {errors.length > 0 && (
              <div className={styles.error} role="alert">
                {errors.map((issue, index) => (
                  <p key={index}>
                    {issue.field === 'line1'
                      ? 'Line 1'
                      : issue.field === 'colors'
                        ? 'Colors'
                        : 'Line 2'}
                    : {issue.message}
                  </p>
                ))}
              </div>
            )}
            <button
              type="button"
              className={styles.textButton}
              onClick={(event) => openEnlarged(event.currentTarget)}
            >
              <ZoomIn size={17} aria-hidden="true" />
              Enlarge your tag
            </button>
            <label className={styles.checkbox}>
              <input
                type="checkbox"
                checked={approved}
                onChange={(event) => setApproved(event.target.checked)}
              />
              <span>
                I’ve checked both lines, the illustration, and colors.
                <small>
                  Your wording is saved exactly as shown. You can review it again in your bag.
                </small>
              </span>
            </label>
            {cart.error && (
              <p role="alert" className={styles.error}>
                {cart.error}
              </p>
            )}
            <div className={styles.purchase}>
              <div className={styles.quantity}>
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity === 1}
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                >
                  <Minus size={16} />
                </button>
                <input
                  aria-label="Quantity"
                  type="number"
                  min="1"
                  max="100"
                  value={quantity}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    if (Number.isInteger(value) && value >= 1 && value <= 100) setQuantity(value);
                  }}
                />
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity === 100}
                  onClick={() => setQuantity((value) => Math.min(100, value + 1))}
                >
                  <Plus size={16} />
                </button>
              </div>
              <button
                type="button"
                className={styles.addButton}
                disabled={!approved || errors.length > 0}
                onClick={addToCart}
              >
                <ShoppingBag size={18} />
                {added ? 'Save another' : 'Save design to bag'}
                {cart.pricingApproved && <span>{currency(cart.unitPriceCents * quantity)}</span>}
              </button>
            </div>
            {added && (
              <p role="status" className={styles.success}>
                <Check size={16} /> Your design is in the basket.{' '}
                <Link href="/cart">
                  View basket <ArrowRight size={15} />
                </Link>
              </p>
            )}
            <p className={styles.help}>
              {cart.commerceEnabled
                ? 'Shipping and any applicable tax are calculated at checkout.'
                : 'Ordering opens soon. Save your design now; no payment is taken.'}
            </p>
          </div>
        </fieldset>
        <aside className={styles.previewColumn} aria-label="Live design preview">
          <div className={styles.previewSticky}>
            <div className={styles.previewHeader}>
              <span className="eyebrow">Your garden tag</span>
              <span className={styles.live}>
                <span />
                Live preview
              </span>
            </div>
            <div
              className={`${styles.previewScene} ${view === 'size' ? styles.sizeScene : ''}`}
              role={view === 'size' ? 'region' : undefined}
              aria-label={view === 'size' ? 'Actual-size tag preview' : undefined}
              tabIndex={view === 'size' ? 0 : undefined}
            >
              {view === 'rear' ? (
                <div className={styles.rear}>
                  <Info size={26} />
                  <h3>Concealed mounting</h3>
                  <p>
                    A concealed rear mount keeps the garden in view. Detailed mounting imagery will
                    be added when available.
                  </p>
                </div>
              ) : (
                <>
                  <div
                    className={`${styles.render} ${view === 'large' ? styles.large : ''} ${view === 'size' ? styles.actualSize : ''}`}
                  >
                    <TagPreview design={design} enlarged={view === 'large'} />
                  </div>
                  <div className={styles.dimension}>
                    <span />
                    95 mm
                    <span />
                  </div>
                  <p className={styles.sceneCaption}>
                    {design.colors.base.name} PETG · {design.colors.detail.name} DETAILS
                  </p>
                </>
              )}
            </div>
            <div className={styles.previewTabs} role="group" aria-label="Preview view">
              {(['front', 'large', 'size', 'rear'] as const).map((tab) => (
                <button
                  key={tab}
                  ref={tab === 'large' ? enlargedTriggerRef : undefined}
                  type="button"
                  aria-pressed={view === tab}
                  className={view === tab ? styles.selectedTab : ''}
                  onClick={(event) =>
                    tab === 'large' ? openEnlarged(event.currentTarget) : setView(tab)
                  }
                >
                  {tab === 'large' && <ZoomIn size={14} />}
                  {
                    {
                      front: 'Front',
                      large: 'Enlarged',
                      size: 'Size reference',
                      rear: 'Rear',
                    }[tab]
                  }
                </button>
              ))}
            </div>
            {view === 'large' && (
              <p className={styles.accessibleText}>
                <strong>Your text:</strong> {design.line1} / {formattedLine2(design)}
              </p>
            )}
            {view === 'size' && (
              <p className={styles.help}>
                A 95 × 45 mm size reference. Screen zoom can change the displayed size; compare with
                a ruler. Scroll horizontally if needed to see the whole tag.
              </p>
            )}
            <div className={styles.productFacts}>
              <div>
                <span>Dimensions</span>
                <strong>95 × 45 mm</strong>
              </div>
              <div>
                <span>Material</span>
                <strong>Two-color PETG</strong>
              </div>
              <div>
                <span>Overall thickness</span>
                <strong>5.8 mm</strong>
              </div>
              <div>
                <span>Lettering</span>
                <strong>0.8 mm raised</strong>
              </div>
            </div>
            <div className={styles.developmentNote}>
              <Info size={17} />
              <p>Illustration; final details confirmed before production.</p>
            </div>
            <button
              type="button"
              className={styles.textButton}
              onClick={downloadProof}
              disabled={errors.length > 0}
            >
              Save a design proof <ArrowRight size={15} />
            </button>
            <div className={styles.bulkNote}>
              <span>Ordering for a garden club or collection?</span>
              <Link href="/bulk-orders">
                View bulk order options <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </aside>
      </div>
      <dialog
        ref={enlargedDialogRef}
        className={styles.enlargedDialog}
        aria-labelledby="enlarged-preview-title"
        aria-describedby="enlarged-preview-description"
        onClose={() => {
          setView('front');
          (dialogOpenerRef.current ?? enlargedTriggerRef.current)?.focus();
        }}
      >
        <div className={styles.dialogHeader}>
          <h2 id="enlarged-preview-title">Enlarged tag preview</h2>
          <button
            type="button"
            aria-label="Close enlarged preview"
            autoFocus
            onClick={() => enlargedDialogRef.current?.close()}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <p id="enlarged-preview-description">
          Review your lettering, illustration, and selected colors.
        </p>
        <div className={styles.dialogTag}>
          <TagPreview design={design} enlarged />
        </div>
        <p className={styles.dialogNames}>
          <span>{design.line1}</span>
          <span>{formattedLine2(design)}</span>
        </p>
      </dialog>
    </div>
  );
}

function ColorChoice({
  side,
  color,
  onChange,
}: {
  side: 'base' | 'detail';
  color: PetgColor;
  onChange: (color: PetgColor) => void;
}) {
  const label = side === 'base' ? 'Base color' : 'Detail color';
  return (
    <div className={styles.colorChoice}>
      <div className={styles.colorHeading}>
        <span>{label}</span>
        <strong>{color.name || 'Your color'}</strong>
      </div>
      <div className={styles.colorSwatches} role="group" aria-label={label}>
        {PETG_REFERENCE_COLORS.map((option) => (
          <button
            key={option.name}
            type="button"
            aria-label={`${label}: ${option.name}`}
            aria-pressed={color.hex === option.hex && color.kind === 'reference'}
            onClick={() => onChange({ ...option })}
            title={option.name}
          >
            <span style={{ backgroundColor: option.hex }} aria-hidden="true" />
            {color.hex === option.hex && color.kind === 'reference' && (
              <Check size={12} aria-hidden="true" />
            )}
            <small>{option.name}</small>
          </button>
        ))}
      </div>
      <button
        type="button"
        className={styles.textButton}
        aria-expanded={color.kind === 'custom'}
        onClick={() => onChange({ ...color, kind: 'custom' })}
      >
        Request another {side} color <ChevronDown size={14} />
      </button>
      {color.kind === 'custom' && (
        <div className={styles.customColor}>
          <label htmlFor={`custom-${side}-name`}>Custom {side} color name</label>
          <input
            className={styles.input}
            id={`custom-${side}-name`}
            value={color.name}
            maxLength={80}
            placeholder="For example, a particular PETG shade"
            onChange={(event) => onChange({ ...color, name: event.target.value })}
          />
          <div className={styles.customHex}>
            <label htmlFor={`custom-${side}-hex`}>
              Custom {side} hex
              <input
                className={styles.input}
                id={`custom-${side}-hex`}
                value={color.hex}
                maxLength={7}
                spellCheck={false}
                onChange={(event) => onChange({ ...color, hex: event.target.value })}
              />
            </label>
            <input
              type="color"
              aria-label={`Custom ${side} color picker`}
              value={/^#[0-9a-fA-F]{6}$/.test(color.hex) ? color.hex : '#000000'}
              onChange={(event) => onChange({ ...color, hex: event.target.value })}
            />
          </div>
          {!/^#[0-9a-fA-F]{6}$/.test(color.hex) && (
            <p className={styles.colorWarning} role="alert">
              Use a six-digit hex color, such as #234B35.
            </p>
          )}
          <p className={styles.help}>Tell us the PETG color you have in mind.</p>
        </div>
      )}
    </div>
  );
}
