import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollReveal } from '../components/ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { ScrollInviteCard } from '../components/ScrollInviteCard';
import { CelebrationsSection } from '../components/CelebrationsSection';
import { PreWeddingSection } from '../components/PreWeddingSection';
import { WishesCardSection } from '../components/WishesCardSection';
import { PhotosCardSection } from '../components/PhotosCardSection';
import { RsvpSection } from '../components/RsvpSection';
import { VenueSection } from '../components/VenueSection';

function ShlokaCard({ invite }) {
  const words = useMemo(() => invite.shloka.split(/\s+/).filter(Boolean), [invite.shloka]);
  const [shownCount, setShownCount] = useState(0);
  const [started, setStarted] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return undefined;
    setShownCount(0);
    const interval = setInterval(() => {
      setShownCount((prev) => {
        if (prev >= words.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 240);
    return () => clearInterval(interval);
  }, [started, words.length]);

  return (
    <section
      ref={cardRef}
      className="card-9-16"
      style={{
        padding: 0,
        justifyContent: 'flex-start',
        aspectRatio: '9 / 16',
        minHeight: 'auto'
      }}
      aria-label="Shri Ganesh Invocation"
    >
      <img
        src="/assets/ganesh-card-bg.png"
        alt="Shri Ganesh ji"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 1
        }}
      />

      <div
        className="card-content-z"
        style={{
          paddingTop: '14%',
          paddingLeft: '22%',
          paddingRight: '22%'
        }}
      >
        <ScrollReveal variant="fade">
          <h1 className="ganesh-invocation">{invite.ganeshInvocation}</h1>
        </ScrollReveal>

        <p className="shloka-lines" aria-label={invite.shloka}>
          {words.map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              className={`shloka-word ${idx < shownCount ? 'is-shown' : ''}`}
            >
              {word}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}

function BlessingsCard({ invite }) {
  return (
    <section className="card-9-16" aria-label="Blessings">
      {/* PDF Card 3: Bells drop in, lotuses rise */}
      <div className="art-layer" style={{ top: 0, right: '8%', width: '26%' }}>
        <ScrollReveal variant="drop">
          <img src="/assets/bells-hanging.png" alt="" />
        </ScrollReveal>
      </div>
      <div className="art-layer art-bottom-full" style={{ padding: '0 6%' }}>
        <ScrollReveal variant="rise" delayMs={120}>
          <img src="/assets/lotuses-trio.png" alt="" />
        </ScrollReveal>
      </div>

      <div className="card-content-z" style={{ paddingTop: '60px', paddingBottom: '80px' }}>
        <ScrollReveal variant="grow">
          <p className="body-muted" style={{ fontStyle: 'italic', marginBottom: '12px', fontSize: '1.08rem' }}>
            {invite.grandparentsTitle}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {(invite.grandparents || []).map((gp, idx) => (
              <p
                className="heading-display"
                key={idx}
                style={{ fontSize: '1.35rem', letterSpacing: '0.05em' }}
              >
                {gp}
              </p>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

function FamiliesCard({ invite }) {
  const { t } = useLanguage();
  return (
    <section className="card-9-16" aria-label="The Families">
      {/* PDF Card 4 exact florals */}
      <div className="art-layer art-tl" style={{ width: '35%' }}>
        <ScrollReveal variant="drop">
          <img src="/assets/floral-top-left-cascade.png" alt="" />
        </ScrollReveal>
      </div>
      <div className="art-layer art-br" style={{ width: '58%' }}>
        <ScrollReveal variant="rise" delayMs={100}>
          <img src="/assets/floral-bottom-right-peony.png" alt="" />
        </ScrollReveal>
      </div>

      <div className="card-content-z" style={{ maxWidth: '320px' }}>
        <ScrollReveal variant="rise">
          <p className="body-muted" style={{ fontStyle: 'italic', fontSize: '1.08rem', marginBottom: '14px' }}>
            {invite.parentsInviteLine}
          </p>

          <h2 className="couple-names" style={{ fontSize: '1.85rem' }}>
            {invite.brideName}
            <span className="couple-amp">{t.withWord}</span>
            {invite.groomName}
          </h2>

          <div className="gold-divider">
            <span className="gold-divider__diamond" />
          </div>

          <p className="body-muted" style={{ fontSize: '0.96rem', marginTop: '6px' }}>
            {t.tilakLabel}: {invite.tilakDateDisplay}
            <br />
            {t.shaddiLabel}: {invite.weddingDateDisplay}
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}

export function InvitePage({ invite, onTriggerPetals }) {
  return (
    <main className="invite-feed">
      {/* 1. Shri Ganesh + Shloka */}
      <ShlokaCard invite={invite} />

      {/* 2. Rolled Paper Scroll (Tap -> Unrolls + Petals + Date Calendar) */}
      <ScrollInviteCard invite={invite} onTriggerPetals={onTriggerPetals} />

      {/* 3. With the blessings of (Bells drop in, lotuses rise) */}
      <BlessingsCard invite={invite} />

      {/* 4. The families (Parents' request) */}
      <FamiliesCard invite={invite} />

      {/* 5. Celebrations (Swipe sideways + Colour theme under card + Tap full screen) */}
      <CelebrationsSection celebrations={invite.celebrations} />

      {/* 6. Pre-wedding photos (Swipe sideways) */}
      <PreWeddingSection photos={invite.preWeddingPhotos} />

      {/* 7. Send your wishes (WhatsApp + MongoDB) */}
      <WishesCardSection invite={invite} asCard />

      {/* 8. Share your photos (Cloudinary + Progress + Tick + MongoDB) */}
      <PhotosCardSection invite={invite} asCard />

      {/* 9. RSVP (Names & phone numbers + Online RSVP) */}
      <RsvpSection contacts={invite.rsvpContacts} />

      {/* 10. Venue + Open in Google Maps */}
      <VenueSection invite={invite} />
    </main>
  );
}
