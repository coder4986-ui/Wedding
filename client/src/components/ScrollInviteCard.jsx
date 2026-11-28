import { useState } from 'react';
import { CalendarPlus, ChevronDown, Sparkles } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';

export function buildGoogleCalendarUrl(invite, mode = 'wedding') {
  const isTilak = mode === 'tilak';
  const title = isTilak
    ? `Tilak Ceremony — ${invite.groomName} & ${invite.brideName}`
    : `Shubh Vivah (Wedding) — ${invite.groomName} & ${invite.brideName}`;
  const location = [invite.venueName, invite.venueCity].filter(Boolean).join(', ');
  const dates = isTilak
    ? '20270304T113000Z/20270304T163000Z'
    : `${invite.weddingStartIso}/${invite.weddingEndIso}`;
  const details = isTilak
    ? `Tilak Ceremony on ${invite.tilakDateDisplay} at ${location}.`
    : `Shubh Vivah on ${invite.weddingDateDisplay} (${invite.weddingTimeDisplay}) at ${location}.`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates,
    details,
    location
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function ScrollInviteCard({ invite, onTriggerPetals }) {
  const [unrolled, setUnrolled] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const { t } = useLanguage();

  const handleTapScroll = () => {
    if (!unrolled) {
      setUnrolled(true);
    }
    if (onTriggerPetals) {
      onTriggerPetals();
    }
  };

  return (
    <section className="card-9-16" aria-label="Wedding Scroll Invitation">
      <div className="art-layer art-tl" style={{ width: '54%' }}>
        <ScrollReveal variant="drop">
          <img src="/assets/floral-top-left-peony.png" alt="" />
        </ScrollReveal>
      </div>
      <div className="art-layer art-br" style={{ width: '58%' }}>
        <ScrollReveal variant="rise" delayMs={100}>
          <img src="/assets/floral-bottom-right-peony.png" alt="" />
        </ScrollReveal>
      </div>

      <div className="card-content-z scroll-stage">
        {!unrolled ? (
          <ScrollReveal variant="grow" className="scroll-stage">
            <button
              type="button"
              className="rolled-scroll-btn"
              onClick={handleTapScroll}
              aria-expanded="false"
            >
              <div className="scroll-rod" />
              <div className="scroll-paper-closed">
                <div className="monogram-seal">{invite.monogram}</div>
              </div>
              <div className="scroll-rod" />
              <span className="tap-cue">
                <Sparkles size={13} />
                {t.tapScroll}
              </span>
            </button>
          </ScrollReveal>
        ) : (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div className="scroll-rod" style={{ maxWidth: '312px' }} />
            <div className="scroll-unrolled-body">
              <div className="monogram-seal" style={{ fontSize: '2.2rem', marginBottom: '6px' }}>
                {invite.monogram}
              </div>

              <p className="eyebrow-gold" style={{ marginBottom: '4px', fontSize: '0.78rem' }}>
                {t.weddingInvitation}
              </p>

              <h2 className="couple-names">
                {invite.groomName}
                <span className="couple-amp">{t.andWord}</span>
                {invite.brideName}
              </h2>

              <div
                style={{
                  margin: '10px auto 4px',
                  padding: '6px 10px',
                  borderRadius: '10px',
                  background: 'rgba(180, 139, 71, 0.1)',
                  fontSize: '0.92rem',
                  color: 'var(--olive-dark)'
                }}
              >
                <strong>{t.tilakLabel}:</strong> {invite.tilakDateDisplay}
              </div>

              <div>
                <button
                  type="button"
                  className="date-pill-btn"
                  onClick={() => setCalendarOpen((v) => !v)}
                  aria-expanded={calendarOpen}
                >
                  <CalendarPlus size={15} color="var(--gold)" />
                  <span>{invite.weddingDateDisplay}</span>
                  <ChevronDown size={14} />
                </button>
                <div style={{ fontSize: '0.78rem', fontStyle: 'italic', color: 'var(--gold)', marginTop: '3px' }}>
                  {t.tapDateHint}
                </div>

                {calendarOpen && (
                  <div className="calendar-popover">
                    <span className="body-muted" style={{ fontSize: '0.86rem' }}>
                      {invite.weddingTimeDisplay} · {invite.venueName}, {invite.venueCity}
                    </span>
                    <a
                      href={buildGoogleCalendarUrl(invite, 'wedding')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-olive"
                      style={{ fontSize: '0.9rem', padding: '8px 12px' }}
                    >
                      <CalendarPlus size={15} />
                      {t.addShaddiCal}
                    </a>
                    <a
                      href={buildGoogleCalendarUrl(invite, 'tilak')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gold-outline"
                      style={{ fontSize: '0.86rem', padding: '7px 12px' }}
                    >
                      <CalendarPlus size={14} />
                      {t.addTilakCal}
                    </a>
                  </div>
                )}
              </div>

              <p className="body-copy" style={{ marginTop: '10px', fontSize: '1.05rem' }}>
                {invite.venueName}, {invite.venueCity}
              </p>

              <button
                type="button"
                className="btn-gold-outline"
                style={{ marginTop: '10px', fontSize: '0.8rem', padding: '5px 12px' }}
                onClick={onTriggerPetals}
              >
                <Sparkles size={12} />
                {t.showerPetalsAgain}
              </button>
            </div>
            <div className="scroll-rod" style={{ maxWidth: '312px' }} />
          </div>
        )}
      </div>
    </section>
  );
}
