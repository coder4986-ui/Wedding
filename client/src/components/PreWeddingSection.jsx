import { useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { CardCorners } from './CardChrome';
import { ScrollReveal } from './ScrollReveal';
import { AssetFrame } from './AssetFrame';
import { useLanguage } from '../i18n/LanguageContext';
import { resolveMediaUrl } from '../config/api';

export function PreWeddingSection({ photos = [] }) {
  const rowRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomPhoto, setZoomPhoto] = useState(null);
  const { t } = useLanguage();

  const handleScroll = () => {
    const row = rowRef.current;
    if (!row || !photos.length) return;
    const slideWidth = row.clientWidth * 0.8;
    const idx = Math.round(row.scrollLeft / Math.max(1, slideWidth));
    setActiveIdx(Math.min(photos.length - 1, Math.max(0, idx)));
  };

  return (
    <section className="card-9-16 card-9-16--flow" aria-label="Pre-wedding Shoot">
      <CardCorners />

      <ScrollReveal variant="drop">
        <p className="eyebrow-gold">{t.ourStoryFrames}</p>
        <h2 className="heading-display" style={{ fontSize: '1.5rem' }}>
          {t.preWeddingShoot}
        </h2>
        <p className="body-muted" style={{ marginTop: '4px' }}>
          {t.swipeGalleryHint}
        </p>
      </ScrollReveal>

      <ScrollReveal variant="grow" delayMs={80} className="card-content-z">
        <div ref={rowRef} className="swipe-row" onScroll={handleScroll}>
          {photos.map((photo) => (
            <div className="photo-slide" key={photo.id}>
              <div
                className="photo-frame-9-16"
                onClick={() => setZoomPhoto(photo)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setZoomPhoto(photo);
                }}
              >
                <AssetFrame
                  src={resolveMediaUrl(photo.src)}
                  slotLabel={photo.label}
                  height="100%"
                  cover
                  badge="Missing Photo Frame"
                />
              </div>
              <span className="body-muted" style={{ fontSize: '0.9rem' }}>
                {photo.caption}
              </span>
            </div>
          ))}
        </div>
      </ScrollReveal>

      <div className="swipe-dots">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            className={`swipe-dot ${activeIdx === idx ? 'is-active' : ''}`}
            onClick={() => {
              const row = rowRef.current;
              if (!row) return;
              row.scrollTo({ left: idx * (row.clientWidth * 0.8 + 14), behavior: 'smooth' });
            }}
            aria-label={`View ${photo.label}`}
          />
        ))}
      </div>

      {zoomPhoto && (
        <div
          className="fullscreen-modal"
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomPhoto(null)}
        >
          <div className="fullscreen-modal__card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setZoomPhoto(null)}
              aria-label="Close photo"
            >
              <X size={18} />
            </button>
            <p className="eyebrow-gold">{t.preWeddingShoot}</p>
            <h3 className="heading-display" style={{ fontSize: '1.25rem', marginBottom: '12px' }}>
              {zoomPhoto.label}
            </h3>
            <AssetFrame
              src={resolveMediaUrl(zoomPhoto.src)}
              slotLabel={zoomPhoto.label}
              height={420}
              cover={false}
              badge="Missing Photo Frame"
            />
            <div style={{ marginTop: '14px' }}>
              <a
                href={resolveMediaUrl(zoomPhoto.src)}
                download={`${zoomPhoto.id || 'prewedding'}.jpg`}
                className="btn-olive"
                style={{ fontSize: '0.92rem', padding: '8px 18px' }}
              >
                <Download size={15} />
                <span>{t.downloadPhoto}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
