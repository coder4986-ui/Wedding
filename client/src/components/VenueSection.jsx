import { MapPin } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';

export function buildGoogleMapsUrl(venueName, venueCity) {
  const query = [venueName, venueCity].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function VenueSection({ invite }) {
  const mapsUrl = buildGoogleMapsUrl(invite.venueName, invite.venueCity);
  const { t } = useLanguage();

  return (
    <section className="card-9-16" aria-label="Venue">
      <div className="art-layer art-tr" style={{ width: '38%' }}>
        <ScrollReveal variant="drop">
          <img src="/assets/floral-top-right-cascade.png" alt="" />
        </ScrollReveal>
      </div>
      <div className="art-layer art-bottom-full">
        <ScrollReveal variant="rise" delayMs={100}>
          <img src="/assets/card-venue-garden.png" alt="" />
        </ScrollReveal>
      </div>

      <div className="card-content-z" style={{ paddingBottom: '128px' }}>
        <ScrollReveal variant="drop">
          <p className="eyebrow-gold">{t.theVenue}</p>
          <h2
            className="heading-display"
            style={{ fontSize: '1.85rem', marginBottom: '10px', padding: '0 8px' }}
          >
            {invite.venueName}
          </h2>
        </ScrollReveal>

        <ScrollReveal variant="rise" delayMs={100}>
          <div>
            <p className="body-copy" style={{ fontSize: '1.12rem' }}>
              {invite.venueCity}
            </p>
            {invite.venueAddress && (
              <p className="body-muted" style={{ marginTop: '2px' }}>
                {invite.venueAddress}
              </p>
            )}
            <p className="body-muted" style={{ fontStyle: 'italic', marginTop: '10px' }}>
              {t.venueGroundsNote}
            </p>

            <div style={{ marginTop: '16px' }}>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold-outline"
                style={{ padding: '10px 22px' }}
              >
                <MapPin size={16} color="var(--gold)" />
                <span>{t.openGoogleMaps}</span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
