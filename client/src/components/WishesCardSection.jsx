import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { apiUrl } from '../config/api';

export function normalizeWhatsappDigits(rawNumber) {
  let digits = String(rawNumber || '').replace(/[^\d]/g, '');
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    digits = `91${digits}`;
  }
  return digits;
}

export function buildWhatsappUrl(rawNumber, guestName, message, invite) {
  const digits = normalizeWhatsappDigits(rawNumber);
  const couple = `${invite.groomName} & ${invite.brideName}`;
  const text = `Namaste ${couple}!\n\nWarm wedding wishes from ${guestName}:\n"${message}"`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function WishesCardSection({ invite, asCard = true }) {
  const [guestName, setGuestName] = useState('');
  const [message, setMessage] = useState('');
  const [wishes, setWishes] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const { t } = useLanguage();

  useEffect(() => {
    fetch(apiUrl('/api/wishes'))
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (Array.isArray(rows)) setWishes(rows);
      })
      .catch(() => {});
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    const trimmedName = guestName.trim();
    const trimmedMsg = message.trim();
    if (!trimmedName || !trimmedMsg) {
      setError('Please enter your name and a message.');
      return;
    }

    const whatsappUrl = buildWhatsappUrl(
      invite.coupleWhatsappNumber,
      trimmedName,
      trimmedMsg,
      invite
    );

    setSending(true);
    try {
      const res = await fetch(apiUrl('/api/wishes'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: trimmedName,
          message: trimmedMsg,
          sentViaWhatsapp: true
        })
      });
      const saved = await res.json();
      if (res.ok) {
        setWishes((prev) => [saved, ...prev]);
      }
    } catch {
      // Proceed to open WhatsApp even if offline
    } finally {
      setSending(false);
    }

    setNotice(t.openingWhatsapp);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    setMessage('');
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
        </>
      )}

      <div className="card-content-z" style={{ paddingTop: asCard ? '54px' : '0' }}>
        <p className="eyebrow-gold" style={{ fontSize: '0.78rem' }}>
          {t.forCouplePrefix} {invite.groomName} &amp; {invite.brideName}
        </p>
        <h2 className="heading-display" style={{ fontSize: '1.5rem', marginBottom: '14px' }}>
          {t.sendYourWishes}
        </h2>

        <form
          onSubmit={handleSend}
          style={{ width: '100%', maxWidth: '320px', display: 'flex', flexDirection: 'column', gap: '10px' }}
        >
          <input
            className="field-input"
            placeholder={t.yourNamePlaceholder}
            aria-label={t.yourNamePlaceholder}
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            required
          />
          <textarea
            className="field-textarea"
            rows={4}
            placeholder={t.wishPlaceholder}
            aria-label={t.wishPlaceholder}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />

          {error && <p style={{ color: '#9c2d2d', fontSize: '0.88rem', margin: 0 }}>{error}</p>}
          {notice && <p style={{ color: 'var(--olive)', fontSize: '0.88rem', margin: 0 }}>{notice}</p>}

          <button type="submit" className="btn-gold-outline" disabled={sending}>
            <Send size={15} />
            <span>{sending ? t.preparingBtn : t.sendWishesBtn}</span>
          </button>
        </form>

        {wishes.length > 0 && (
          <div
            style={{
              width: '100%',
              maxWidth: '320px',
              marginTop: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              textAlign: 'left'
            }}
          >
            {wishes.slice(0, asCard ? 3 : 30).map((w) => (
              <div
                key={w._id}
                style={{
                  padding: '9px 12px',
                  borderRadius: '10px',
                  background: 'rgba(255, 253, 247, 0.85)',
                  border: '1px solid rgba(180, 139, 71, 0.28)'
                }}
              >
                <p className="body-muted" style={{ fontStyle: 'italic', fontSize: '0.94rem', margin: 0 }}>
                  &ldquo;{w.message}&rdquo;
                </p>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, letterSpacing: '0.12em', color: 'var(--gold)', marginTop: '3px', textTransform: 'uppercase' }}>
                  {w.guestName}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );

  if (asCard) {
    return (
      <section className="card-9-16 card-9-16--flow" aria-label="Send Your Wishes">
        {inner}
      </section>
    );
  }

  return <section className="paper-panel">{inner}</section>;
}
