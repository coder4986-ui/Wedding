import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Check, ChevronLeft, ChevronRight, Download, Maximize2, X } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { apiUrl, resolveMediaUrl } from '../config/api';

async function compressIfLarge(file) {
  const MAX_BYTES = 3.5 * 1024 * 1024;
  if (!file || file.size <= MAX_BYTES || !file.type?.startsWith('image/')) {
    return file;
  }
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1920;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(file);
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) return resolve(file);
          const safeName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
          resolve(new File([blob], safeName, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        0.85
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

function uploadSinglePhoto(file, uploaderName, onProgress) {
  return new Promise(async (resolve, reject) => {
    const preparedFile = await compressIfLarge(file);
    const formData = new FormData();
    formData.append('photo', preparedFile);
    formData.append('uploaderName', uploaderName || 'Wedding Guest');

    const xhr = new XMLHttpRequest();
    xhr.open('POST', apiUrl('/api/photos'));

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.round((event.loaded / event.total) * 100);
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          onProgress(100);
          resolve(JSON.parse(xhr.responseText));
        } catch {
          reject(new Error('Invalid server response'));
        }
      } else {
        let message = 'Upload failed';
        try {
          message = JSON.parse(xhr.responseText)?.error || message;
        } catch {
          // ignore
        }
        reject(new Error(message));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while uploading'));
    xhr.send(formData);
  });
}

export function PhotosCardSection({ invite, asCard = true }) {
  const inputRef = useRef(null);
  const [uploaderName, setUploaderName] = useState('');
  const [queue, setQueue] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [brokenIds, setBrokenIds] = useState({});
  const [activeIdx, setActiveIdx] = useState(null);
  const { t } = useLanguage();

  useEffect(() => {
    fetch(apiUrl('/api/photos'))
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (Array.isArray(rows)) setGallery(rows);
      })
      .catch(() => {});
  }, []);

  const handleFilesSelected = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const entries = files.map((file, i) => ({
      id: `${Date.now()}-${i}-${file.name}`,
      file,
      preview: URL.createObjectURL(file),
      progress: 0,
      status: 'uploading',
      error: ''
    }));

    setQueue((prev) => [...entries, ...prev]);

    for (const entry of entries) {
      try {
        const saved = await uploadSinglePhoto(entry.file, uploaderName, (pct) => {
          setQueue((prev) =>
            prev.map((item) => (item.id === entry.id ? { ...item, progress: pct } : item))
          );
        });
        setQueue((prev) =>
          prev.map((item) =>
            item.id === entry.id ? { ...item, progress: 100, status: 'done' } : item
          )
        );
        setGallery((prev) => [saved, ...prev]);
      } catch (err) {
        setQueue((prev) =>
          prev.map((item) =>
            item.id === entry.id ? { ...item, status: 'error', error: err.message } : item
          )
        );
      }
    }

    event.target.value = '';
  };

  const visibleGallery = asCard ? gallery.slice(0, 6) : gallery;
  const activePhoto = activeIdx !== null ? visibleGallery[activeIdx] : null;

  const inner = (
    <>
      {asCard && (
        <>
          <div className="art-layer art-tl" style={{ width: '48%' }}>
            <ScrollReveal variant="drop">
              <img src="/assets/floral-top-left-peony.png" alt="" />
            </ScrollReveal>
          </div>
          <div className="art-layer art-tr" style={{ width: '48%', transform: 'scaleX(-1)' }}>
            <ScrollReveal variant="drop">
              <img src="/assets/floral-top-left-peony.png" alt="" />
            </ScrollReveal>
          </div>
          <div className="art-layer art-bottom-full" style={{ padding: '0 8%' }}>
            <ScrollReveal variant="rise">
              <img src="/assets/lotuses-trio.png" alt="" />
            </ScrollReveal>
          </div>
        </>
      )}

      <div
        className="card-content-z"
        style={{
          paddingTop: asCard ? '54px' : '0',
          paddingBottom: asCard ? '84px' : '0'
        }}
      >
        <p className="eyebrow-gold" style={{ fontSize: '0.78rem' }}>
          {t.forCouplePrefix} {invite.groomName} &amp; {invite.brideName}
        </p>
        <h2 className="heading-display" style={{ fontSize: '1.5rem' }}>
          {t.shareYourPhotos}
        </h2>
        <p className="body-muted" style={{ fontStyle: 'italic', margin: '6px 0 14px', maxWidth: '280px' }}>
          {t.sharePhotosSub}
        </p>

        <input
          className="field-input"
          style={{ maxWidth: '300px', marginBottom: '10px' }}
          placeholder={t.yourNameOptional}
          aria-label={t.yourNameOptional}
          value={uploaderName}
          onChange={(e) => setUploaderName(e.target.value)}
        />

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={handleFilesSelected}
        />

        <button
          type="button"
          className="upload-dropzone"
          style={{ width: '100%', maxWidth: '300px' }}
          onClick={() => inputRef.current?.click()}
        >
          <Camera size={22} color="var(--gold)" />
          <span className="body-copy" style={{ fontSize: '1.02rem' }}>
            {t.tapAddPhotos}
          </span>
          <span className="body-muted" style={{ fontStyle: 'italic', fontSize: '0.82rem' }}>
            {t.savedCloudAlbum}
          </span>
        </button>

        {queue.length > 0 && (
          <div
            style={{
              width: '100%',
              maxWidth: '300px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              marginTop: '12px',
              textAlign: 'left'
            }}
          >
            {queue.map((item) => (
              <div className="upload-item" key={item.id}>
                <img src={item.preview} alt={item.file.name} className="upload-item__thumb" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '0.88rem',
                      color: 'var(--olive-dark)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {item.file.name}
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${item.progress}%` }} />
                  </div>
                  <div className="body-muted" style={{ fontSize: '0.76rem', marginTop: '2px' }}>
                    {item.status === 'done'
                      ? t.uploadedLabel
                      : item.status === 'error'
                        ? item.error
                        : `${t.uploadingLabel} ${item.progress}%`}
                  </div>
                </div>
                {item.status === 'done' && (
                  <div className="tick-badge" aria-label="Uploaded">
                    <Check size={14} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {gallery.length > 0 && (
          <div style={{ width: '100%', maxWidth: '320px', marginTop: '14px' }}>
            <p className="eyebrow-gold" style={{ fontSize: '0.74rem', marginBottom: '8px' }}>
              {t.weddingAlbumCount} ({gallery.length})
            </p>
            <div className="gallery-grid">
              {visibleGallery.map((photo, idx) => {
                const isBroken = Boolean(brokenIds[photo._id]);
                const downloadHref = apiUrl(`/api/photos/${photo._id}/download`);
                const photoSrc = resolveMediaUrl(photo.url);
                return (
                  <figure
                    className="gallery-tile"
                    style={{ margin: 0, position: 'relative' }}
                    key={photo._id}
                  >
                    {isBroken ? (
                      <div
                        style={{
                          aspectRatio: '3 / 4',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '10px',
                          textAlign: 'center',
                          background: 'var(--gold-soft)',
                          color: 'var(--olive-muted)',
                          fontSize: '0.78rem'
                        }}
                      >
                        {t.photoUnavailable}
                      </div>
                    ) : (
                      <div
                        role="button"
                        tabIndex={0}
                        aria-label={`Open ${photo.originalName || 'wedding photo'}`}
                        onClick={() => setActiveIdx(idx)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setActiveIdx(idx);
                        }}
                        style={{ position: 'relative', cursor: 'pointer' }}
                      >
                        <img
                          src={photoSrc}
                          alt={photo.originalName || 'Wedding memory'}
                          loading="lazy"
                          onError={() =>
                            setBrokenIds((prev) => ({ ...prev, [photo._id]: true }))
                          }
                        />
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            top: '6px',
                            left: '6px',
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            background: 'rgba(20, 20, 20, 0.56)',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Maximize2 size={12} />
                        </span>
                      </div>
                    )}

                    {!isBroken && (
                      <a
                        href={downloadHref}
                        download={photo.originalName || 'wedding-photo.jpg'}
                        onClick={(e) => e.stopPropagation()}
                        title={t.downloadPhoto}
                        aria-label={`${t.downloadPhoto} ${photo.originalName || 'photo'}`}
                        style={{
                          position: 'absolute',
                          top: '6px',
                          right: '6px',
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: 'rgba(20, 20, 20, 0.62)',
                          color: '#fff',
                          border: '1px solid rgba(255,255,255,0.3)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Download size={13} />
                      </a>
                    )}

                    <figcaption className="body-muted" style={{ padding: '5px 6px', fontSize: '0.76rem' }}>
                      {photo.uploaderName || 'Wedding Guest'}
                    </figcaption>
                  </figure>
                );
              })}
            </div>

            {asCard && gallery.length > 6 && (
              <div style={{ marginTop: '10px' }}>
                <Link to="/photos" className="btn-gold-outline" style={{ fontSize: '0.84rem', padding: '7px 14px' }}>
                  {t.viewAllPhotos} ({gallery.length})
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      {activePhoto && (
        <div
          className="fullscreen-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Wedding photo viewer"
          onClick={() => setActiveIdx(null)}
        >
          <div
            className="fullscreen-modal__card"
            style={{ padding: '24px 16px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setActiveIdx(null)}
              aria-label="Close photo viewer"
            >
              <X size={18} />
            </button>

            <p className="eyebrow-gold" style={{ marginBottom: '4px' }}>
              {t.weddingAlbumCount}
            </p>
            <p className="body-muted" style={{ fontSize: '0.9rem', margin: '0 0 10px' }}>
              {activePhoto.uploaderName || 'Wedding Guest'}
            </p>

            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                maxHeight: '58dvh',
                overflow: 'hidden',
                borderRadius: '12px',
                border: '1px solid var(--gold-line)'
              }}
            >
              <img
                src={resolveMediaUrl(activePhoto.url)}
                alt={activePhoto.originalName || 'Wedding memory'}
                style={{
                  maxWidth: '100%',
                  maxHeight: '58dvh',
                  objectFit: 'contain',
                  display: 'block'
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                marginTop: '14px',
                flexWrap: 'wrap'
              }}
            >
              {visibleGallery.length > 1 && (
                <button
                  type="button"
                  className="btn-gold-outline"
                  style={{ padding: '8px 12px' }}
                  onClick={() =>
                    setActiveIdx((prev) =>
                      prev === 0 ? visibleGallery.length - 1 : prev - 1
                    )
                  }
                  aria-label="Previous photo"
                >
                  <ChevronLeft size={16} />
                </button>
              )}

              <a
                href={apiUrl(`/api/photos/${activePhoto._id}/download`)}
                download={activePhoto.originalName || 'wedding-photo.jpg'}
                className="btn-olive"
                style={{ fontSize: '0.94rem', padding: '9px 18px' }}
              >
                <Download size={16} />
                <span>{t.downloadPhoto}</span>
              </a>

              {visibleGallery.length > 1 && (
                <button
                  type="button"
                  className="btn-gold-outline"
                  style={{ padding: '8px 12px' }}
                  onClick={() =>
                    setActiveIdx((prev) => (prev + 1) % visibleGallery.length)
                  }
                  aria-label="Next photo"
                >
                  <ChevronRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );

  if (asCard) {
    return (
      <section className="card-9-16 card-9-16--flow" aria-label="Share Your Photos">
        {inner}
      </section>
    );
  }

  return <section className="paper-panel">{inner}</section>;
}
