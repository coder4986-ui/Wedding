import { useState } from 'react';
import { Check, Phone, Send } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { apiUrl } from '../config/api';

export function RsvpSection({ contacts = [] }) {
  const [showForm, setShowForm] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [guestCount, setGuestCount] = useState(2);
  const [attending, setAttending] = useState('attending');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { t } = useLanguage();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(apiUrl('/api/rsvps'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestName, phone, guestCount, attending, note })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save RSVP');
      }
      setSubmitted(true);
      setGuestName('');
      setPhone('');
      setNote('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card-9-16" aria-label="RSVP">
      <div className="art-layer art-tr" style={{ width: '50%', transform: 'scaleX(-1)' }}>
        <ScrollReveal variant="drop">
          <img src="/assets/floral-top-left-peony.png" alt="" />
        </ScrollReveal>
      </div>
      <div className="art-layer art-bl" style={{ width: '54%', transform: 'scaleX(-1)' }}>
        <ScrollReveal variant="rise" delayMs={100}>
          <img src="/assets/floral-bottom-right-peony.png" alt="" />
        </ScrollReveal>
      </div>

      <div className="card-content-z" style={{ maxWidth: '320px' }}>
        <ScrollReveal variant="drop">
          <p className="body-muted" style={{ fontStyle: 'italic', marginBottom: '12px' }}>
            {t.rsvpSub}
          </p>
          <h2 className="heading-display" style={{ fontSize: '2.1rem', marginBottom: '12px' }}>
            {t.rsvpTitle}
          </h2>
        </ScrollReveal>

        <ScrollReveal variant="rise" delayMs={80}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
            {contacts.map((c, idx) => (
              <a
                key={`${c.phone}-${idx}`}
                href={`tel:${c.phone.replace(/\s+/g, '')}`}
                className="rsvp-contact-row"
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.02rem', color: 'var(--olive-dark)' }}>
                    {c.name}
                  </div>
                  {c.relation && (
                    <div className="body-muted" style={{ fontSize: '0.84rem' }}>
                      {c.relation}
                    </div>
                  )}
                </div>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontWeight: 600,
                    color: 'var(--gold)',
                    fontSize: '0.92rem'
                  }}
                >
                  <Phone size={14} />
                  <span>{c.phone}</span>
                </div>
              </a>
            ))}
          </div>
        </ScrollReveal>

        <div style={{ marginTop: '14px', width: '100%' }}>
          {!showForm && !submitted && (
            <button
              type="button"
              className="btn-gold-outline"
              onClick={() => setShowForm(true)}
            >
              {t.confirmAttendanceBtn}
            </button>
          )}

          {submitted && (
            <div className="paper-panel" style={{ padding: '14px', textAlign: 'center' }}>
              <div className="tick-badge" style={{ margin: '0 auto 6px' }}>
                <Check size={15} />
              </div>
              <p className="heading-display" style={{ fontSize: '1.05rem' }}>
                {t.thankYouConfirming}
              </p>
              <button
                type="button"
                className="btn-gold-outline"
                style={{ marginTop: '8px', fontSize: '0.84rem', padding: '6px 12px' }}
                onClick={() => {
                  setSubmitted(false);
                  setShowForm(true);
                }}
              >
                {t.updateRsvp}
              </button>
            </div>
          )}

          {showForm && !submitted && (
            <form
              onSubmit={handleSubmit}
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                background: 'rgba(255, 253, 246, 0.92)',
                padding: '12px',
                borderRadius: '12px',
                border: '1px solid var(--gold-line)'
              }}
            >
              <input
                className="field-input"
                placeholder={t.fullNamePlaceholder}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                required
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 0.65fr', gap: '8px' }}>
                <input
                  className="field-input"
                  placeholder={t.phonePlaceholder}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <input
                  type="number"
                  min={1}
                  max={20}
                  className="field-input"
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  aria-label="Number of guests"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  type="button"
                  className={attending === 'attending' ? 'btn-olive' : 'btn-gold-outline'}
                  style={{ padding: '7px 8px', fontSize: '0.86rem' }}
                  onClick={() => setAttending('attending')}
                >
                  {t.attendingBtn}
                </button>
                <button
                  type="button"
                  className={attending === 'declined' ? 'btn-olive' : 'btn-gold-outline'}
                  style={{ padding: '7px 8px', fontSize: '0.86rem' }}
                  onClick={() => setAttending('declined')}
                >
                  {t.cantMakeItBtn}
                </button>
              </div>
              <input
                className="field-input"
                placeholder={t.notePlaceholder}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              {error && <p style={{ color: '#9c2d2d', fontSize: '0.85rem', margin: 0 }}>{error}</p>}
              <button type="submit" className="btn-olive" disabled={submitting}>
                <Send size={14} />
                <span>{submitting ? t.savingBtn : t.submitRsvpBtn}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
