import { useEffect, useRef, useState } from 'react';
import { Camera, Check } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';

function uploadSinglePhoto(file, uploaderName, onProgress) {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('uploaderName', uploaderName || 'Wedding Guest');

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/photos');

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
  const { t } = useLanguage();

  useEffect(() => {
    fetch('/api/photos')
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
          <div style={{ width: '100%', maxWidth: '310px', marginTop: '14px' }}>
            <p className="eyebrow-gold" style={{ fontSize: '0.74rem', marginBottom: '8px' }}>
              {t.weddingAlbumCount} ({gallery.length})
            </p>
            <div className="gallery-grid">
              {gallery.slice(0, asCard ? 4 : 100).map((photo) => (
                <figure className="gallery-tile" style={{ margin: 0 }} key={photo._id}>
                  <img src={photo.url} alt={photo.originalName || 'Wedding memory'} loading="lazy" />
                  <figcaption className="body-muted" style={{ padding: '4px 6px', fontSize: '0.76rem' }}>
                    {photo.uploaderName || 'Wedding Guest'}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>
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
