import { useEffect, useState } from 'react';

/**
 * Displays an image exactly as placed in /public/assets (cutout from PDF or uploaded photo).
 * If the asset is missing, renders a clearly marked empty frame instead of generating/replacing artwork.
 */
export function AssetFrame({
  src,
  slotLabel,
  height = 170,
  cover = false,
  badge = 'Missing Artwork Frame',
  className = ''
}) {
  const [missing, setMissing] = useState(!src);

  useEffect(() => {
    setMissing(!src);
  }, [src]);

  if (missing) {
    return (
      <div
        className={`empty-asset-frame ${className}`}
        style={{ minHeight: typeof height === 'number' ? `${height}px` : height }}
        role="img"
        aria-label={`${slotLabel} (empty frame)`}
      >
        <span className="empty-asset-frame__badge">{badge}</span>
        <span className="empty-asset-frame__title">{slotLabel}</span>
        <span className="empty-asset-frame__hint">
          Place image at <code>{src || '/assets/...'}</code>
        </span>
      </div>
    );
  }

  return (
    <div
      className={`asset-image-wrap ${cover ? 'asset-image-wrap--cover' : ''} ${className}`}
      style={{ height: typeof height === 'number' ? `${height}px` : height }}
    >
      <img
        src={src}
        alt={slotLabel}
        onError={() => setMissing(true)}
        loading="lazy"
      />
    </div>
  );
}
