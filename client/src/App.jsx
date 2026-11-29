import { useCallback, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Languages, Palette, SlidersHorizontal } from 'lucide-react';
import { fallbackInvite } from './data/fallbackInvite';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { resolveInviteForLanguage } from './i18n/translations';
import { WEDDING_THEMES } from './i18n/themes';
import { apiUrl } from './config/api';
import { PetalShower } from './components/PetalShower';
import { BottomNav } from './components/BottomNav';
import { InvitePage } from './pages/InvitePage';
import { WishesPage } from './pages/WishesPage';
import { PhotosPage } from './pages/PhotosPage';
import { AdminPage } from './pages/AdminPage';

function AppShell() {
  const [invite, setInvite] = useState(fallbackInvite);
  const [petalBurstKey, setPetalBurstKey] = useState(0);
  const [previewTheme, setPreviewTheme] = useState('');
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  useEffect(() => {
    fetch(apiUrl('/api/invite'))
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

  const activeTheme = previewTheme || invite.theme || 'cream-olive';

  const handleInviteUpdated = (updated) => {
    setInvite(updated);
    if (updated?.theme) {
      setPreviewTheme(updated.theme);
    }
  };

  return (
    <BrowserRouter>
      <div
        className={`app-shell ${lang === 'hi' ? 'lang-hi' : ''}`}
        data-theme={activeTheme}
      >
        <PetalShower burstKey={petalBurstKey} />

        <div className="phone-column">
          <header className="top-ribbon">
            <Link to="/" className="top-ribbon__brand">
              {localizedInvite.monogram}
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}>
              <button
                type="button"
                onClick={() => setThemeMenuOpen((v) => !v)}
                aria-label="Switch website theme"
                title="Themes"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.75rem',
                  color: 'var(--olive)',
                  border: '1px solid var(--gold-line)',
                  borderRadius: '999px',
                  padding: '3px 8px',
                  background: 'transparent',
                  cursor: 'pointer'
                }}
              >
                <Palette size={12} color="var(--gold)" />
                <span>{lang === 'hi' ? 'थीम' : 'Theme'}</span>
              </button>

              {themeMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '115%',
                    right: 0,
                    zIndex: 60,
                    width: '215px',
                    padding: '8px',
                    borderRadius: '12px',
                    background: 'var(--cream)',
                    border: '1px solid var(--gold-line)',
                    boxShadow: '0 12px 28px rgba(0,0,0,0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  {WEDDING_THEMES.map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => {
                        setPreviewTheme(th.id);
                        setThemeMenuOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        padding: '7px 9px',
                        borderRadius: '9px',
                        border: activeTheme === th.id ? '1.5px solid var(--gold)' : '1px solid var(--gold-line)',
                        background: activeTheme === th.id ? 'var(--gold-soft)' : 'transparent',
                        color: 'var(--olive-dark)',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <span>{lang === 'hi' ? th.nameHi : th.nameEn}</span>
                      <span style={{ display: 'inline-flex', gap: '3px' }}>
                        {th.swatches.map((hex, i) => (
                          <span
                            key={i}
                            style={{
                              width: '10px',
                              height: '10px',
                              borderRadius: '50%',
                              background: hex,
                              border: '1px solid rgba(128,128,128,0.4)'
                            }}
                          />
                        ))}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div
                role="group"
                aria-label="Language switch"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  border: '1px solid var(--gold-line)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                  background: 'var(--cream-card)'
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
              element={<AdminPage invite={invite} onInviteUpdated={handleInviteUpdated} />}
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
