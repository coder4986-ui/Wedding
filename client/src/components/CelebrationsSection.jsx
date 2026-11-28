import { useRef, useState } from 'react';
import { Calendar, Clock, MapPin, Maximize2, X } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';

function CelebrationArtBackdrop({ eventKey }) {
  if (eventKey === 'mehndi') {
    return (
      <div className="art-layer art-br" style={{ width: '52%', top: '4%', bottom: 0 }}>
        <img
          src="/assets/celebration-mehndi.png"
          alt=""
          style={{ height: '100%', width: '100%', objectFit: 'contain', objectPosition: 'right bottom' }}
        />
      </div>
    );
  }
  if (eventKey === 'sangeet') {
    return (
      <div className="art-layer art-bl" style={{ width: '48%', top: 0, bottom: 0 }}>
        <img
          src="/assets/celebration-sangeet.png"
          alt=""
          style={{ height: '100%', width: '100%', objectFit: 'contain', objectPosition: 'left bottom' }}
        />
      </div>
    );
  }
  if (eventKey === 'haldi') {
    return (
      <>
        <div className="art-layer art-tr" style={{ width: '44%' }}>
          <img src="/assets/celebration-haldi-top.png" alt="" />
        </div>
        <div className="art-layer art-br" style={{ width: '60%' }}>
          <img src="/assets/celebration-haldi.png" alt="" />
        </div>
      </>
    );
  }
  if (eventKey === 'shubh-vivah') {
    return (
      <>
        <div className="art-layer art-tl" style={{ width: '25%' }}>
          <img src="/assets/vivah-left-vine.png" alt="" />
        </div>
        <div className="art-layer" style={{ top: 0, left: '18%', width: '22%' }}>
          <img src="/assets/vivah-bells.png" alt="" />
        </div>
        <div className="art-layer art-bottom-full">
          <img src="/assets/celebration-vivah.png" alt="" />
        </div>
      </>
    );
  }
  // Tilak (uses palace garden + top right floral cascade)
  return (
    <>
      <div className="art-layer art-tr" style={{ width: '34%' }}>
        <img src="/assets/floral-top-right-cascade.png" alt="" />
      </div>
      <div className="art-layer art-bottom-full">
        <img src="/assets/card-venue-garden.png" alt="" />
      </div>
    </>
  );
}

export function CelebrationsSection({ celebrations = [] }) {
  const rowRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const { t } = useLanguage();

  const handleScroll = () => {
    const row = rowRef.current;
    if (!row || !celebrations.length) return;
    const slideWidth = row.clientWidth * 0.84;
    const idx = Math.round(row.scrollLeft / Math.max(1, slideWidth));
    setActiveIndex(Math.min(celebrations.length - 1, Math.max(0, idx)));
  };

  const scrollToSlide = (idx) => {
    const row = rowRef.current;
    if (!row) return;
    const slideWidth = row.clientWidth * 0.84 + 14;
    row.scrollTo({ left: idx * slideWidth, behavior: 'smooth' });
  };

  return (
    <section className="card-9-16 card-9-16--flow" aria-label="The Celebrations">
      <ScrollReveal variant="drop">
        <p className="eyebrow-gold">{t.shubhMuhurat}</p>
        <h2 className="heading-display" style={{ fontSize: '1.55rem' }}>
          {t.theCelebrations}
        </h2>
        <p className="body-muted" style={{ marginTop: '4px', fontSize: '0.92rem' }}>
          {t.swipeTapHint}
        </p>
      </ScrollReveal>

      <ScrollReveal variant="rise" delayMs={80} className="card-content-z">
        <div
          ref={rowRef}
          className="swipe-row"
          onScroll={handleScroll}
          role="region"
          aria-label="Wedding functions carousel"
        >
          {celebrations.map((fn) => (
            <div className="celebration-slide" key={fn.key}>
              <button
                type="button"
                className="celebration-card"
                onClick={() => setSelectedEvent(fn)}
              >
                <CelebrationArtBackdrop eventKey={fn.key} />

                <div className="celebration-card__inner">
                  {fn.dayNum && <p className="celebration-day-num">{fn.dayNum}</p>}
                  {fn.monthDay && <p className="celebration-month-day">{fn.monthDay}</p>}
                  {fn.tagline && (
                    <p className="body-muted" style={{ fontStyle: 'italic', fontSize: '0.9rem', margin: '0 0 4px' }}>
                      {fn.tagline}
                    </p>
                  )}

                  <h3 className="celebration-title">{fn.title}</h3>

                  <p className="body-copy" style={{ fontSize: '0.96rem', fontWeight: 600 }}>
                    {fn.time}
                  </p>
                  <p className="body-muted" style={{ fontSize: '0.9rem', margin: '3px 0 6px' }}>
                    {fn.venue}
                  </p>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '0.72rem',
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: 'var(--gold)',
                      fontWeight: 700
                    }}
                  >
                    <Maximize2 size={11} />
                    {t.tapToOpen}
                  </span>
                </div>
              </button>

              {/* Dress code pill cleanly UNDERNEATH the card */}
              <div className="dress-theme-pill" aria-label={`${t.colourTheme} ${fn.dressCodeLabel}`}>
                <span style={{ fontWeight: 600, color: 'var(--olive-muted)' }}>{t.colourTheme}</span>
                <span className="dress-dots">
                  {(fn.dressCodeColors || []).slice(0, 3).map((hex, i) => (
                    <span
                      key={`${fn.key}-dot-${i}`}
                      className="dress-dot"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </span>
                <span style={{ fontWeight: 600 }}>{fn.dressCodeLabel}</span>
              </div>
            </div>
          ))}
        </div>
      </ScrollReveal>

      <div className="swipe-dots" aria-label="Celebration slides">
        {celebrations.map((fn, idx) => (
          <button
            key={fn.key}
            type="button"
            className={`swipe-dot ${activeIndex === idx ? 'is-active' : ''}`}
            onClick={() => scrollToSlide(idx)}
            aria-label={`Show ${fn.title}`}
          />
        ))}
      </div>

      {selectedEvent && (
        <div
          className="fullscreen-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedEvent.title} details`}
          onClick={() => setSelectedEvent(null)}
        >
          <div className="fullscreen-modal__card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setSelectedEvent(null)}
              aria-label="Close full screen card"
            >
              <X size={18} />
            </button>

            <CelebrationArtBackdrop eventKey={selectedEvent.key} />

            <div className="celebration-card__inner" style={{ maxWidth: '280px', padding: '18px 16px' }}>
              {selectedEvent.dayNum && (
                <p className="celebration-day-num" style={{ fontSize: '2.2rem' }}>
                  {selectedEvent.dayNum}
                </p>
              )}
              {selectedEvent.monthDay && (
                <p className="celebration-month-day">{selectedEvent.monthDay}</p>
              )}
              {selectedEvent.tagline && (
                <p className="body-muted" style={{ fontStyle: 'italic', marginBottom: '6px' }}>
                  {selectedEvent.tagline}
                </p>
              )}

              <h2 className="celebration-title" style={{ fontSize: '2rem' }}>
                {selectedEvent.title}
              </h2>

              <div className="gold-divider">
                <span className="gold-divider__diamond" />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <p className="body-copy" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', fontSize: '1.05rem' }}>
                  <Calendar size={16} color="var(--gold)" />
                  <span>{selectedEvent.date}</span>
                </p>
                <p className="body-copy" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', fontSize: '1.05rem' }}>
                  <Clock size={16} color="var(--gold)" />
                  <span>{selectedEvent.time}</span>
                </p>
                <p className="body-copy" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', fontSize: '1.05rem' }}>
                  <MapPin size={16} color="var(--gold)" />
                  <span>{selectedEvent.venue}</span>
                </p>
              </div>

              <div style={{ marginTop: '14px' }}>
                <div className="dress-theme-pill">
                  <span style={{ fontWeight: 600, color: 'var(--olive-muted)' }}>{t.colourTheme}</span>
                  <span className="dress-dots">
                    {(selectedEvent.dressCodeColors || []).slice(0, 3).map((hex, i) => (
                      <span
                        key={`modal-dot-${i}`}
                        className="dress-dot"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  <span style={{ fontWeight: 600 }}>{selectedEvent.dressCodeLabel}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
