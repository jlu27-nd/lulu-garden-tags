'use client';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import styles from './garden-hero.module.css';

export const GARDEN_SCENES = [
  {
    id: 'conifer-garden',
    title: 'Conifer garden',
    src: '/images/garden/conifer-garden.webp',
    alt: 'Black and white Pinus parviflora / Aoi tag on wire stakes beneath a pine.',
  },
  {
    id: 'arboretum-path',
    title: 'Arboretum path',
    src: '/images/garden/arboretum-path.webp',
    alt: 'Black and white Abies koreana / Ice Breaker tag beside an arboretum path.',
  },
  {
    id: 'garden-border',
    title: 'Garden border',
    src: '/images/garden/garden-border.webp',
    alt: 'Forest-green and ivory Acer palmatum / Japanese maple tag beneath maple leaves and ferns.',
  },
] as const;
const ROTATION_INTERVAL_MS = 7000;
export type GardenHeroProps = {
  /** An approved price supplied by the server; omit when pricing is not approved. */
  priceLabel?: string;
  autoPlay?: boolean;
};
export function GardenHero({ priceLabel, autoPlay = true }: GardenHeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [rotationRequested, setRotationRequested] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [ready, setReady] = useState(false);
  const [manualAnnouncement, setManualAnnouncement] = useState('');
  // Focus stops rotation before a pointer click; preserve the customer's intended action.
  const pointerRotationAction = useRef<'play' | 'pause' | null>(null);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const visible = document.visibilityState === 'visible';
    setReducedMotion(preference.matches);
    setDocumentVisible(visible);
    setRotationRequested(autoPlay && !preference.matches && visible);
    setReady(true);
    const updateMotionPreference = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) setRotationRequested(false);
    };
    const updateVisibility = () => {
      const isVisible = document.visibilityState === 'visible';
      setDocumentVisible(isVisible);
      if (!isVisible) setRotationRequested(false);
    };
    preference.addEventListener('change', updateMotionPreference);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      preference.removeEventListener('change', updateMotionPreference);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, [autoPlay]);
  const rotating = ready && rotationRequested && !hovered && documentVisible && !reducedMotion;
  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(
      () => setActiveIndex((index) => (index + 1) % GARDEN_SCENES.length),
      ROTATION_INTERVAL_MS,
    );
    return () => window.clearInterval(timer);
  }, [rotating]);
  function selectSlide(index: number) {
    const next = (index + GARDEN_SCENES.length) % GARDEN_SCENES.length;
    setActiveIndex(next);
    setRotationRequested(false);
    setManualAnnouncement(
      `${GARDEN_SCENES[next].title}. Scene ${next + 1} of ${GARDEN_SCENES.length}.`,
    );
  }
  function navigateWithKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const destinations: Record<string, number> = {
      ArrowLeft: activeIndex - 1,
      ArrowRight: activeIndex + 1,
      Home: 0,
      End: GARDEN_SCENES.length - 1,
    };
    if (event.key in destinations) {
      event.preventDefault();
      selectSlide(destinations[event.key]);
    }
  }
  return (
    <section
      className={styles.hero}
      aria-labelledby="garden-hero-heading"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setRotationRequested(false)}
    >
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Personalized garden tags</p>
        <h1 id="garden-hero-heading">
          Remember <br />
          every plant.
        </h1>
        <p className={styles.description}>
          Give your plants a name you can read. Raised lettering, two lines of your text, and a
          botanical detail in the colors you choose.
        </p>
        <div className={styles.actions}>
          <Link href="/design" className={styles.primaryLink}>
            Design your tag <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/products/personalized-garden-tag" className={styles.detailLink}>
            Explore the garden tag
          </Link>
        </div>
        <p className={styles.price}>{priceLabel ?? 'Design yours now · ordering opens soon'}</p>
        <div className={styles.productNote}>
          <span>Two lines. Your words.</span>
          <span>95 × 45 mm · PETG</span>
        </div>
      </div>
      <div
        className={styles.media}
        role="region"
        aria-roledescription="carousel"
        aria-label="LuLu tags in the garden"
      >
        <div className={styles.stage} id="lulu-garden-slides" aria-live="off">
          {GARDEN_SCENES.map((scene, index) => (
            <figure
              className={styles.slide}
              key={scene.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${GARDEN_SCENES.length}: ${scene.title}`}
              hidden={index !== activeIndex}
            >
              <Image
                src={scene.src}
                alt={scene.alt}
                fill
                sizes="(max-width: 960px) 100vw, (min-width: 1600px) 1024px, 64vw"
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : undefined}
                className={styles.image}
              />
            </figure>
          ))}
          <span className={styles.sceneNumber} aria-hidden="true">
            0{activeIndex + 1} / 03
          </span>
        </div>
        <div className={styles.toolbar}>
          <p className={styles.sceneTitle} aria-live="off">
            {GARDEN_SCENES[activeIndex].title}
          </p>
          <div
            className={styles.controls}
            role="group"
            aria-label="Garden slideshow controls"
            onKeyDown={navigateWithKeys}
          >
            <button
              type="button"
              className={styles.rotationButton}
              aria-label={
                reducedMotion
                  ? 'Automatic slideshow disabled for reduced motion'
                  : rotationRequested
                    ? 'Pause slideshow'
                    : 'Play slideshow'
              }
              title={
                reducedMotion
                  ? 'Reduced motion: use the scene controls'
                  : rotationRequested
                    ? 'Pause slideshow'
                    : 'Play slideshow'
              }
              disabled={!ready || reducedMotion}
              onPointerDown={() => {
                pointerRotationAction.current = rotationRequested ? 'pause' : 'play';
              }}
              onPointerCancel={() => {
                pointerRotationAction.current = null;
              }}
              onClick={() => {
                const action =
                  pointerRotationAction.current ?? (rotationRequested ? 'pause' : 'play');
                pointerRotationAction.current = null;
                setRotationRequested(action === 'play' && !reducedMotion);
              }}
            >
              {rotationRequested ? (
                <Pause size={15} aria-hidden="true" />
              ) : (
                <Play size={15} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              aria-label="Previous garden scene"
              aria-controls="lulu-garden-slides"
              onClick={() => selectSlide(activeIndex - 1)}
            >
              <ArrowLeft size={19} aria-hidden="true" />
            </button>
            <div className={styles.dots} role="group" aria-label="Choose a garden scene">
              {GARDEN_SCENES.map((scene, index) => (
                <button
                  key={scene.id}
                  type="button"
                  aria-label={`Show ${scene.title.toLowerCase()}`}
                  aria-pressed={index === activeIndex}
                  aria-current={index === activeIndex ? 'true' : 'false'}
                  aria-controls="lulu-garden-slides"
                  onClick={() => selectSlide(index)}
                >
                  <span aria-hidden="true" />
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-label="Next garden scene"
              aria-controls="lulu-garden-slides"
              onClick={() => selectSlide(activeIndex + 1)}
            >
              <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </div>
        <p className={styles.provenance}>
          AI-generated garden scenes based on LuLu product photos.
        </p>
        <p className={styles.srOnly} aria-live="polite" aria-atomic="true">
          {manualAnnouncement}
        </p>
      </div>
    </section>
  );
}
