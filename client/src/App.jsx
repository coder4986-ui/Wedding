import { useCallback, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Languages, SlidersHorizontal } from 'lucide-react';
import { fallbackInvite } from './data/fallbackInvite';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { resolveInviteForLanguage } from './i18n/translations';
import { PetalShower } from './components/PetalShower';
import { BottomNav } from './components/BottomNav';
import { InvitePage } from './pages/InvitePage';
import { WishesPage } from './pages/WishesPage';
import { PhotosPage } from './pages/PhotosPage';
import { AdminPage } from './pages/AdminPage';

function AppShell() {
  const [invite, setInvite] = useState(fallbackInvite);
  const [petalBurstKey, setPetalBurstKey] = useState(0);
  const { lang, setLang, t } = useLanguage();

  useEffect(() => {
    fetch('/api/invite')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.monogram) {
          setInvite(data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!petalBurstKey) return undefined;
    const timer = setTimeout(() => {
      setPetalBurstKey(0);
    }, 7300);
    return () => clearTimeout(timer);
  }, [petalBurstKey]);

  const triggerPetals = useCallback(() => {
    setPetalBurstKey(Date.now());
  }, []);

  const localizedInvite = useMemo(
    () => resolveInviteForLanguage(invite, lang),
    [invite, lang]
  );

  return (
    <BrowserRouter>
      <div className={`app-shell ${lang === 'hi' ? 'lang-hi' : ''}`}>
        <PetalShower burstKey={petalBurstKey} />

        <div className="phone-column">
          <header className="top-ribbon">
            <Link to="/" className="top-ribbon__brand">
              {localizedInvite.monogram}
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div
                role="group"
                aria-label="Language switch"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  border: '1px solid var(--gold-line)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                  background: '#fffdf7'
                }}
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  style={{
                    border: 'none',
                    padding: '3px 8px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: lang === 'en' ? 'var(--olive)' : 'transparent',
                    color: lang === 'en' ? 'var(--cream)' : 'var(--olive)'
                  }}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  style={{
                    border: 'none',
                    padding: '3px 8px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    background: lang === 'hi' ? 'var(--olive)' : 'transparent',
                    color: lang === 'hi' ? 'var(--cream)' : 'var(--olive)'
                  }}
                >
                  <Languages size={11} />
                  <span>हिं</span>
                </button>
              </div>

              <Link
                to="/admin"
                title="Admin Panel"
                aria-label="Open Admin Panel"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.75rem',
                  color: 'var(--olive-muted)',
                  border: '1px solid var(--gold-line)',
                  borderRadius: '999px',
                  padding: '3px 8px'
                }}
              >
                <SlidersHorizontal size={12} />
                <span>{t.editBtn}</span>
              </Link>
            </div>
          </header>

          <Routes>
            <Route
              path="/"
              element={<InvitePage invite={localizedInvite} onTriggerPetals={triggerPetals} />}
            />
            <Route path="/wishes" element={<WishesPage invite={localizedInvite} />} />
            <Route path="/photos" element={<PhotosPage invite={localizedInvite} />} />
            <Route
              path="/admin"
              element={<AdminPage invite={invite} onInviteUpdated={setInvite} />}
            />
          </Routes>
        </div>

        <BottomNav />
      </div>
    </BrowserRouter>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}

export default App;
