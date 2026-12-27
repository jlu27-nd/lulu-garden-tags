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
} from 'lucide-react';
import {
  assessDesign,
  botanicalCapitalization,
  configSchema,
  defaultDesign,
  formattedLine2,
  renderTagSvg,
  taxonomySchema,
  type DesignConfig,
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
export function Configurator() {
  const [design, setDesign] = useState<DesignConfig>(defaultDesign),
    [query, setQuery] = useState(defaultDesign.line1),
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
    [matchLabel, setMatchLabel] = useState('Fir · stylized genus illustration'),
    [showAll, setShowAll] = useState(false),
    [library, setLibrary] = useState<LibraryEntry[]>([]);
  const cart = useCart(),
    inputRef = useRef<HTMLInputElement>(null);
  const issues = assessDesign(design),
    errors = issues.filter((issue) => issue.severity === 'error');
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
  function change(patch: Partial<DesignConfig>) {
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
    setMatchLabel(recommendation.description);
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
    setMatchLabel('Your selection · stylized illustration');
  }
  function downloadProof() {
    const blob = new Blob([renderTagSvg(design)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob),
      link = document.createElement('a');
    link.href = url;
    link.download = 'lulu-development-design-proof.svg';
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
        <p className="eyebrow">A little detail. A lasting connection.</p>
        <h1>A name, beautifully planted.</h1>
        <p>
          Bring your garden’s story to life. Make a marker that’s as individual as the plant beside
          it.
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
                <h2>Name your plant</h2>
                <p>Two lines. Your plant’s own personality.</p>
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
              Search a scientific name, common name, or synonym. Manual names are welcome.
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
                        {taxon.family} · {taxon.status === 'synonym' ? 'Synonym' : 'GBIF record'}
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
                    ? 'GBIF name selected · please verify your plant’s identity'
                    : 'Custom name · not yet verified')}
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
                <strong>This name is a botanical synonym.</strong>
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
                <h2>A botanical finishing touch</h2>
                <p>Choose the illustration that feels right.</p>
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
              <Check size={13} aria-hidden="true" /> {matchLabel}. Artwork is decorative, not a
              diagnostic identification.
            </p>
          </div>
          <div className={styles.section}>
            <div className={styles.sectionHeading}>
              <span className={styles.number}>03</span>
              <div>
                <h2>Make it yours</h2>
                <p>A final look before it goes in your basket.</p>
              </div>
            </div>
            {errors.length > 0 && (
              <div className={styles.error} role="alert">
                {errors.map((issue, index) => (
                  <p key={index}>
                    {issue.field === 'line1' ? 'Line 1' : 'Line 2'}: {issue.message}
                  </p>
                ))}
              </div>
            )}
            <label className={styles.checkbox}>
              <input
                type="checkbox"
                checked={approved}
                onChange={(event) => setApproved(event.target.checked)}
              />
              <span>
                I’ve checked both lines and the illustration.
                <small>
                  Personalized text will be made exactly as shown in the approved proof.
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
                {added ? 'Add another' : 'Add to basket'}
                <span>{currency(cart.unitPriceCents * quantity)}</span>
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
              {cart.pricingApproved
                ? 'Shipping and any applicable tax are calculated at checkout.'
                : 'Illustrative price, pending business approval.'}{' '}
              {!cart.commerceEnabled &&
                'Payments remain unavailable until business and manufacturing setup is approved.'}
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
            <div className={styles.previewScene}>
              {view === 'rear' ? (
                <div className={styles.rear}>
                  <Info size={26} />
                  <h3>Concealed mounting</h3>
                  <p>
                    The validated Coupon E rear geometry has not been provided. A rear technical
                    drawing will appear here once it is supplied.
                  </p>
                  <small>No production mounting geometry is generated.</small>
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
                  <p className={styles.sceneCaption}>BLACK PETG · RAISED YELLOW DETAIL</p>
                </>
              )}
            </div>
            <div className={styles.previewTabs} role="group" aria-label="Preview view">
              {(['front', 'large', 'size', 'rear'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={view === tab}
                  className={view === tab ? styles.selectedTab : ''}
                  onClick={() => setView(tab)}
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
                Shown at 95 × 45 CSS millimeters. Actual screen size varies with zoom and display
                calibration; use a ruler to compare.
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
              <p>
                <strong>Development rendering</strong>Approximate front silhouette and provisional
                text limits. The validated CAD, font, and nozzle specifications are still required
                for production approval.
              </p>
            </div>
            <button type="button" className={styles.textButton} onClick={downloadProof}>
              Download your development proof <ArrowRight size={15} />
            </button>
            <div className={styles.bulkNote}>
              <span>Planning a bigger planting?</span>
              <Link href="/bulk-orders">
                Let’s talk garden club & bulk orders <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
