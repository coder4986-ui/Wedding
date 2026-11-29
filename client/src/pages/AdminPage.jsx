import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ExternalLink,
  ImagePlus,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Unlock
} from 'lucide-react';
import { WEDDING_THEMES } from '../i18n/themes';
import { normalizeWhatsappDigits } from '../components/WishesCardSection';
import { apiUrl, resolveMediaUrl } from '../config/api';

const TABS = [
  { id: 'details', label: 'Details' },
  { id: 'hindi', label: 'हिन्दी' },
  { id: 'celebrations', label: 'Events' },
  { id: 'photos', label: 'Photos' },
  { id: 'guests', label: 'Guests' }
];

export function AdminPage({ invite, onInviteUpdated }) {
  const [passcode, setPasscode] = useState(() => sessionStorage.getItem('shaddi_admin_code') || '');
  const [unlocked, setUnlocked] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [checkingAuth, setCheckingAuth] = useState(false);

  const [tab, setTab] = useState('details');
  const [draft, setDraft] = useState(() => structuredClone(invite));
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const [rsvps, setRsvps] = useState([]);
  const [wishes, setWishes] = useState([]);
  const [albumPhotos, setAlbumPhotos] = useState([]);
  const [uploadingSlotId, setUploadingSlotId] = useState('');

  useEffect(() => {
    setDraft(structuredClone(invite));
  }, [invite]);

  const verifyPasscode = async (codeToCheck) => {
    setCheckingAuth(true);
    setLoginError('');
    try {
      const res = await fetch(apiUrl('/api/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: codeToCheck })
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Incorrect passcode');
      }
      sessionStorage.setItem('shaddi_admin_code', codeToCheck);
      setUnlocked(true);
    } catch (err) {
      sessionStorage.removeItem('shaddi_admin_code');
      setUnlocked(false);
      setLoginError(err.message);
    } finally {
      setCheckingAuth(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem('shaddi_admin_code');
    if (saved) {
      verifyPasscode(saved);
    }
  }, []);

  const loadGuestData = async () => {
    try {
      const [r, w, p] = await Promise.all([
        fetch(apiUrl('/api/rsvps')).then((res) => (res.ok ? res.json() : [])),
        fetch(apiUrl('/api/wishes')).then((res) => (res.ok ? res.json() : [])),
        fetch(apiUrl('/api/photos')).then((res) => (res.ok ? res.json() : []))
      ]);
      if (Array.isArray(r)) setRsvps(r);
      if (Array.isArray(w)) setWishes(w);
      if (Array.isArray(p)) setAlbumPhotos(p);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (unlocked) {
      loadGuestData();
    }
  }, [unlocked]);

  const handleSaveAll = async (nextDraft = draft) => {
    setSaving(true);
    setSaveError('');
    setSaveMessage('');
    const normalizedDraft = {
      ...nextDraft,
      coupleWhatsappNumber: normalizeWhatsappDigits(nextDraft.coupleWhatsappNumber)
    };
    try {
      const res = await fetch(apiUrl('/api/invite'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': passcode
        },
        body: JSON.stringify(normalizedDraft)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save changes');
      }
      setDraft(data);
      if (onInviteUpdated) onInviteUpdated(data);
      setSaveMessage('All changes saved live!');
      setTimeout(() => setSaveMessage(''), 4000);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!window.confirm('Reset all invitation text & celebrations back to defaults?')) return;
    setSaving(true);
    setSaveError('');
    try {
      const res = await fetch(apiUrl('/api/admin/reset'), {
        method: 'POST',
        headers: { 'x-admin-passcode': passcode }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset');
      setDraft(data);
      if (onInviteUpdated) onInviteUpdated(data);
      setSaveMessage('Reset to default template!');
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPreWedding = async (slotId, file) => {
    if (!file) return;
    setUploadingSlotId(slotId);
    setSaveError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(apiUrl('/api/admin/asset'), {
        method: 'POST',
        headers: { 'x-admin-passcode': passcode },
        body: fd
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      const updated = {
        ...draft,
        preWeddingPhotos: (draft.preWeddingPhotos || []).map((p) =>
          p.id === slotId ? { ...p, src: data.url } : p
        )
      };
      setDraft(updated);
      await handleSaveAll(updated);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setUploadingSlotId('');
    }
  };

  const handleDeleteRecord = async (type, id) => {
    try {
      const res = await fetch(apiUrl(`/api/${type}/${id}`), {
        method: 'DELETE',
        headers: { 'x-admin-passcode': passcode }
      });
      if (!res.ok) return;
      if (type === 'rsvps') setRsvps((prev) => prev.filter((x) => x._id !== id));
      if (type === 'wishes') setWishes((prev) => prev.filter((x) => x._id !== id));
      if (type === 'photos') setAlbumPhotos((prev) => prev.filter((x) => x._id !== id));
    } catch {
      // ignore
    }
  };

  if (!unlocked) {
    return (
      <main className="page-section">
        <section className="paper-panel" style={{ textAlign: 'center', padding: '28px 18px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: 'var(--gold-soft)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px',
              color: 'var(--gold)'
            }}
          >
            <Lock size={22} />
          </div>
          <p className="eyebrow-gold">Owner Control Panel</p>
          <h1 className="heading-display" style={{ fontSize: '1.45rem', marginBottom: '8px' }}>
            Wedding Admin
          </h1>
          <p className="body-muted" style={{ marginBottom: '16px' }}>
            Enter your admin passcode to edit names, dates, celebrations, photos, and guest responses.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              verifyPasscode(passcode);
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '280px', margin: '0 auto' }}
          >
            <input
              type="password"
              className="field-input"
              placeholder="Enter passcode"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              required
            />
            {loginError && <p style={{ color: '#9c2d2d', fontSize: '0.9rem', margin: 0 }}>{loginError}</p>}
            <button type="submit" className="btn-olive" disabled={checkingAuth}>
              <Unlock size={15} />
              <span>{checkingAuth ? 'Checking...' : 'Unlock Admin'}</span>
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="page-section">
      {/* Header + Save Action */}
      <section className="paper-panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div>
            <p className="eyebrow-gold" style={{ marginBottom: '2px' }}>Admin Panel</p>
            <h1 className="heading-display" style={{ fontSize: '1.35rem' }}>
              Edit Everything
            </h1>
          </div>
          <Link to="/" className="btn-gold-outline" style={{ padding: '6px 12px', fontSize: '0.84rem' }}>
            <ExternalLink size={14} />
            <span>View Invite</span>
          </Link>
        </div>

        {/* Tab Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '5px',
            marginTop: '14px'
          }}
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={tab === t.id ? 'btn-olive' : 'btn-gold-outline'}
              style={{ padding: '7px 4px', fontSize: '0.82rem' }}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
          <button
            type="button"
            className="btn-olive"
            style={{ flex: 1 }}
            disabled={saving}
            onClick={() => handleSaveAll()}
          >
            <Save size={15} />
            <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
          </button>
          <button
            type="button"
            className="btn-gold-outline"
            title="Reset to default template"
            onClick={handleResetDefaults}
            style={{ padding: '8px 12px' }}
          >
            <RotateCcw size={15} />
          </button>
        </div>

        {saveMessage && (
          <p style={{ color: 'var(--olive)', fontWeight: 600, fontSize: '0.92rem', margin: '8px 0 0', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Check size={15} />
            {saveMessage}
          </p>
        )}
        {saveError && (
          <p style={{ color: '#9c2d2d', fontSize: '0.9rem', margin: '8px 0 0' }}>{saveError}</p>
        )}
      </section>

      {/* TAB 1: DETAILS */}
      {tab === 'details' && (
        <section className="paper-panel" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h2 className="heading-display" style={{ fontSize: '1.15rem' }}>Couple, Dates &amp; Venue</h2>

          <div className="field-group">
            <label className="field-label">Website Theme</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {WEDDING_THEMES.map((th) => {
                const selected = (draft.theme || 'cream-olive') === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, theme: th.id })}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: '5px',
                      padding: '8px 10px',
                      borderRadius: '10px',
                      border: selected ? '1.75px solid var(--gold)' : '1px solid var(--gold-line)',
                      background: selected ? 'var(--gold-soft)' : 'var(--cream-card)',
                      color: 'var(--olive-dark)',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>{th.nameEn}</span>
                    <span style={{ display: 'inline-flex', gap: '4px' }}>
                      {th.swatches.map((hex, i) => (
                        <span
                          key={i}
                          style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: hex,
                            border: '1px solid rgba(128,128,128,0.4)'
                          }}
                        />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '0.45fr 1fr', gap: '8px' }}>
            <div className="field-group">
              <label className="field-label">Monogram</label>
              <input
                className="field-input"
                value={draft.monogram || ''}
                onChange={(e) => setDraft({ ...draft, monogram: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">WhatsApp (e.g. 918858189628)</label>
              <input
                className="field-input"
                placeholder="918858189628"
                value={draft.coupleWhatsappNumber || ''}
                onChange={(e) => setDraft({ ...draft, coupleWhatsappNumber: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div className="field-group">
              <label className="field-label">Groom Name</label>
              <input
                className="field-input"
                value={draft.groomName || ''}
                onChange={(e) => setDraft({ ...draft, groomName: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Bride Name</label>
              <input
                className="field-input"
                value={draft.brideName || ''}
                onChange={(e) => setDraft({ ...draft, brideName: e.target.value })}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Ganesh Invocation</label>
            <input
              className="field-input"
              value={draft.ganeshInvocation || ''}
              onChange={(e) => setDraft({ ...draft, ganeshInvocation: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label className="field-label">Sanskrit Shloka</label>
            <textarea
              className="field-textarea"
              rows={2}
              value={draft.shloka || ''}
              onChange={(e) => setDraft({ ...draft, shloka: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div className="field-group">
              <label className="field-label">Tilak Date</label>
              <input
                className="field-input"
                value={draft.tilakDateDisplay || ''}
                onChange={(e) => setDraft({ ...draft, tilakDateDisplay: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Shaddi / Wedding Date</label>
              <input
                className="field-input"
                value={draft.weddingDateDisplay || ''}
                onChange={(e) => setDraft({ ...draft, weddingDateDisplay: e.target.value })}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Wedding Time Display</label>
            <input
              className="field-input"
              value={draft.weddingTimeDisplay || ''}
              onChange={(e) => setDraft({ ...draft, weddingTimeDisplay: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div className="field-group">
              <label className="field-label">Venue Name</label>
              <input
                className="field-input"
                value={draft.venueName || ''}
                onChange={(e) => setDraft({ ...draft, venueName: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Venue City</label>
              <input
                className="field-input"
                value={draft.venueCity || ''}
                onChange={(e) => setDraft({ ...draft, venueCity: e.target.value })}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Full Venue Address</label>
            <input
              className="field-input"
              value={draft.venueAddress || ''}
              onChange={(e) => setDraft({ ...draft, venueAddress: e.target.value })}
            />
          </div>

          <div className="gold-divider"><span className="gold-divider__diamond" /></div>

          <div className="field-group">
            <label className="field-label">Blessings Heading</label>
            <input
              className="field-input"
              value={draft.grandparentsTitle || ''}
              onChange={(e) => setDraft({ ...draft, grandparentsTitle: e.target.value })}
            />
          </div>

          <div className="field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="field-label">Grandparents Lines</label>
              <button
                type="button"
                className="btn-gold-outline"
                style={{ padding: '3px 10px', fontSize: '0.78rem' }}
                onClick={() => setDraft({ ...draft, grandparents: [...(draft.grandparents || []), ''] })}
              >
                <Plus size={12} /> Add
              </button>
            </div>
            {(draft.grandparents || []).map((gp, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '6px' }}>
                <input
                  className="field-input"
                  value={gp}
                  onChange={(e) => {
                    const next = [...draft.grandparents];
                    next[idx] = e.target.value;
                    setDraft({ ...draft, grandparents: next });
                  }}
                />
                <button
                  type="button"
                  className="btn-gold-outline"
                  style={{ padding: '0 10px' }}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      grandparents: draft.grandparents.filter((_, i) => i !== idx)
                    })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="field-group">
            <label className="field-label">Parents Invitation Line</label>
            <textarea
              className="field-textarea"
              rows={2}
              value={draft.parentsInviteLine || ''}
              onChange={(e) => setDraft({ ...draft, parentsInviteLine: e.target.value })}
            />
          </div>

          <div className="gold-divider"><span className="gold-divider__diamond" /></div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="field-label">RSVP Contacts</label>
            <button
              type="button"
              className="btn-gold-outline"
              style={{ padding: '3px 10px', fontSize: '0.78rem' }}
              onClick={() =>
                setDraft({
                  ...draft,
                  rsvpContacts: [
                    ...(draft.rsvpContacts || []),
                    { name: 'Family Member', relation: '', phone: '+91 88581 89628' }
                  ]
                })
              }
            >
              <Plus size={12} /> Add Contact
            </button>
          </div>

          {(draft.rsvpContacts || []).map((c, idx) => (
            <div
              key={idx}
              style={{
                padding: '10px',
                borderRadius: '10px',
                border: '1px solid var(--gold-line)',
                background: '#fffdf7',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}
            >
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  className="field-input"
                  placeholder="Contact Name"
                  value={c.name}
                  onChange={(e) => {
                    const next = [...draft.rsvpContacts];
                    next[idx] = { ...next[idx], name: e.target.value };
                    setDraft({ ...draft, rsvpContacts: next });
                  }}
                />
                <button
                  type="button"
                  className="btn-gold-outline"
                  style={{ padding: '0 10px' }}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      rsvpContacts: draft.rsvpContacts.filter((_, i) => i !== idx)
                    })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <input
                  className="field-input"
                  placeholder="Relation / Role"
                  value={c.relation || ''}
                  onChange={(e) => {
                    const next = [...draft.rsvpContacts];
                    next[idx] = { ...next[idx], relation: e.target.value };
                    setDraft({ ...draft, rsvpContacts: next });
                  }}
                />
                <input
                  className="field-input"
                  placeholder="Phone"
                  value={c.phone}
                  onChange={(e) => {
                    const next = [...draft.rsvpContacts];
                    next[idx] = { ...next[idx], phone: e.target.value };
                    setDraft({ ...draft, rsvpContacts: next });
                  }}
                />
              </div>
            </div>
          ))}
        </section>
      )}

      {/* TAB 2: HINDI SECTION */}
      {tab === 'hindi' && (
        <section className="paper-panel" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <h2 className="heading-display" style={{ fontSize: '1.15rem' }}>
              हिन्दी अनुवाद (Hindi Section)
            </h2>
            <p className="body-muted" style={{ fontSize: '0.88rem', margin: '4px 0 0' }}>
              जब अतिथि ऊपर &ldquo;हिं&rdquo; चुनेंगे, तब ये हिन्दी विवरण दिखेंगे (खाली छोड़ने पर डिफ़ॉल्ट हिन्दी / अंग्रेज़ी नाम दिखेंगे)।
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div className="field-group">
              <label className="field-label">वर का नाम (Groom Hindi)</label>
              <input
                className="field-input"
                placeholder="जैसे: विवेक शर्मा"
                value={draft.hindi?.groomName || ''}
                onChange={(e) =>
                  setDraft({ ...draft, hindi: { ...(draft.hindi || {}), groomName: e.target.value } })
                }
              />
            </div>
            <div className="field-group">
              <label className="field-label">वधू का नाम (Bride Hindi)</label>
              <input
                className="field-input"
                placeholder="जैसे: तान्या कपूर"
                value={draft.hindi?.brideName || ''}
                onChange={(e) =>
                  setDraft({ ...draft, hindi: { ...(draft.hindi || {}), brideName: e.target.value } })
                }
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div className="field-group">
              <label className="field-label">तिलक तिथि (हिन्दी)</label>
              <input
                className="field-input"
                placeholder="४ मार्च २०२७, गुरुवार"
                value={draft.hindi?.tilakDateDisplay || ''}
                onChange={(e) =>
                  setDraft({ ...draft, hindi: { ...(draft.hindi || {}), tilakDateDisplay: e.target.value } })
                }
              />
            </div>
            <div className="field-group">
              <label className="field-label">शुभ विवाह तिथि (हिन्दी)</label>
              <input
                className="field-input"
                placeholder="९ मार्च २०२७, मंगलवार"
                value={draft.hindi?.weddingDateDisplay || ''}
                onChange={(e) =>
                  setDraft({ ...draft, hindi: { ...(draft.hindi || {}), weddingDateDisplay: e.target.value } })
                }
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div className="field-group">
              <label className="field-label">स्थल का नाम (Venue Hindi)</label>
              <input
                className="field-input"
                placeholder="जैसे: रेवतीपुर"
                value={draft.hindi?.venueName || ''}
                onChange={(e) =>
                  setDraft({ ...draft, hindi: { ...(draft.hindi || {}), venueName: e.target.value } })
                }
              />
            </div>
            <div className="field-group">
              <label className="field-label">शहर (City Hindi)</label>
              <input
                className="field-input"
                placeholder="जैसे: गाजीपुर"
                value={draft.hindi?.venueCity || ''}
                onChange={(e) =>
                  setDraft({ ...draft, hindi: { ...(draft.hindi || {}), venueCity: e.target.value } })
                }
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">पूरा पता (Address Hindi)</label>
            <input
              className="field-input"
              placeholder="रेवतीपुर, गाजीपुर (232328)"
              value={draft.hindi?.venueAddress || ''}
              onChange={(e) =>
                setDraft({ ...draft, hindi: { ...(draft.hindi || {}), venueAddress: e.target.value } })
              }
            />
          </div>

          <div className="field-group">
            <label className="field-label">माता-पिता का आमंत्रण संदेश (हिन्दी)</label>
            <textarea
              className="field-textarea"
              rows={2}
              placeholder="परिवारजनों की ओर से इस पावन परिणय उत्सव में पधारने का स्नेहभरा आमंत्रण"
              value={draft.hindi?.parentsInviteLine || ''}
              onChange={(e) =>
                setDraft({ ...draft, hindi: { ...(draft.hindi || {}), parentsInviteLine: e.target.value } })
              }
            />
          </div>

          <div className="field-group">
            <label className="field-label">बुजुर्गों के नाम (प्रति पंक्ति)</label>
            <textarea
              className="field-textarea"
              rows={2}
              placeholder="स्वर्गीय श्री ... एवं श्रीमती ..."
              value={(draft.hindi?.grandparents || []).join('\n')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  hindi: {
                    ...(draft.hindi || {}),
                    grandparents: e.target.value.split('\n')
                  }
                })
              }
            />
          </div>

          <div className="gold-divider"><span className="gold-divider__diamond" /></div>
          <label className="field-label">कार्यक्रमों का हिन्दी विवरण</label>

          {(draft.celebrations || []).map((ev, idx) => {
            const hiList = Array.isArray(draft.hindi?.celebrations) ? draft.hindi.celebrations : [];
            const hiEv = hiList[idx] || {};
            const updateHiEv = (patch) => {
              const nextHi = [...hiList];
              nextHi[idx] = { key: ev.key, ...hiEv, ...patch };
              setDraft({
                ...draft,
                hindi: { ...(draft.hindi || {}), celebrations: nextHi }
              });
            };
            return (
              <div
                key={`hi-${ev.key}-${idx}`}
                style={{
                  padding: '10px',
                  borderRadius: '10px',
                  border: '1px solid var(--gold-line)',
                  background: '#fffdf7',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--gold)' }}>
                  {ev.title}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <input
                    className="field-input"
                    placeholder="हिन्दी शीर्षक"
                    value={hiEv.title || ''}
                    onChange={(e) => updateHiEv({ title: e.target.value })}
                  />
                  <input
                    className="field-input"
                    placeholder="हिन्दी समय"
                    value={hiEv.time || ''}
                    onChange={(e) => updateHiEv({ time: e.target.value })}
                  />
                </div>
                <input
                  className="field-input"
                  placeholder="हिन्दी स्थान"
                  value={hiEv.venue || ''}
                  onChange={(e) => updateHiEv({ venue: e.target.value })}
                />
                <input
                  className="field-input"
                  placeholder="हिन्दी संदेश / पंक्ति"
                  value={hiEv.tagline || ''}
                  onChange={(e) => updateHiEv({ tagline: e.target.value })}
                />
              </div>
            );
          })}
        </section>
      )}

      {/* TAB 2: CELEBRATIONS */}
      {tab === 'celebrations' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {(draft.celebrations || []).map((fn, idx) => (
            <div className="paper-panel" key={fn.key + idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="heading-display" style={{ fontSize: '1.1rem' }}>
                  {fn.title || `Event ${idx + 1}`}
                </h3>
                <button
                  type="button"
                  className="btn-gold-outline"
                  style={{ padding: '4px 9px', fontSize: '0.78rem' }}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      celebrations: draft.celebrations.filter((_, i) => i !== idx)
                    })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '0.45fr 1fr', gap: '6px' }}>
                <input
                  className="field-input"
                  placeholder="Day (04TH)"
                  value={fn.dayNum || ''}
                  onChange={(e) => {
                    const next = [...draft.celebrations];
                    next[idx] = { ...next[idx], dayNum: e.target.value };
                    setDraft({ ...draft, celebrations: next });
                  }}
                />
                <input
                  className="field-input"
                  placeholder="MARCH 2027, THURSDAY"
                  value={fn.monthDay || ''}
                  onChange={(e) => {
                    const next = [...draft.celebrations];
                    next[idx] = { ...next[idx], monthDay: e.target.value };
                    setDraft({ ...draft, celebrations: next });
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <input
                  className="field-input"
                  placeholder="Title"
                  value={fn.title}
                  onChange={(e) => {
                    const next = [...draft.celebrations];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setDraft({ ...draft, celebrations: next });
                  }}
                />
                <input
                  className="field-input"
                  placeholder="Full Date"
                  value={fn.date}
                  onChange={(e) => {
                    const next = [...draft.celebrations];
                    next[idx] = { ...next[idx], date: e.target.value };
                    setDraft({ ...draft, celebrations: next });
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <input
                  className="field-input"
                  placeholder="Time"
                  value={fn.time}
                  onChange={(e) => {
                    const next = [...draft.celebrations];
                    next[idx] = { ...next[idx], time: e.target.value };
                    setDraft({ ...draft, celebrations: next });
                  }}
                />
                <input
                  className="field-input"
                  placeholder="Venue"
                  value={fn.venue}
                  onChange={(e) => {
                    const next = [...draft.celebrations];
                    next[idx] = { ...next[idx], venue: e.target.value };
                    setDraft({ ...draft, celebrations: next });
                  }}
                />
              </div>

              <textarea
                className="field-textarea"
                rows={2}
                placeholder="Poetic tagline"
                value={fn.tagline || ''}
                onChange={(e) => {
                  const next = [...draft.celebrations];
                  next[idx] = { ...next[idx], tagline: e.target.value };
                  setDraft({ ...draft, celebrations: next });
                }}
              />

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <input
                  className="field-input"
                  style={{ flex: 1, minWidth: '150px' }}
                  placeholder="Dress code label"
                  value={fn.dressCodeLabel}
                  onChange={(e) => {
                    const next = [...draft.celebrations];
                    next[idx] = { ...next[idx], dressCodeLabel: e.target.value };
                    setDraft({ ...draft, celebrations: next });
                  }}
                />
                {(fn.dressCodeColors || ['#2e5b3c', '#5d8a55', '#a9c996']).map((hex, cIdx) => (
                  <input
                    key={cIdx}
                    type="color"
                    value={hex}
                    onChange={(e) => {
                      const next = [...draft.celebrations];
                      const cols = [...(next[idx].dressCodeColors || [])];
                      cols[cIdx] = e.target.value;
                      next[idx] = { ...next[idx], dressCodeColors: cols };
                      setDraft({ ...draft, celebrations: next });
                    }}
                    style={{ width: '32px', height: '32px', border: 'none', background: 'none', cursor: 'pointer' }}
                  />
                ))}
              </div>
            </div>
          ))}

          <button
            type="button"
            className="btn-gold-outline"
            onClick={() =>
              setDraft({
                ...draft,
                celebrations: [
                  ...(draft.celebrations || []),
                  {
                    key: `event-${Date.now()}`,
                    dayNum: '05TH',
                    monthDay: 'MARCH 2027, FRIDAY',
                    tagline: 'Celebrate with us',
                    title: 'New Ceremony',
                    date: '5th March 2027, Friday',
                    time: '6:00 PM onwards',
                    venue: draft.venueName || '[Venue]',
                    artworkSlot: 'Ceremony Artwork',
                    artworkPath: '/assets/card-venue-garden.png',
                    dressCodeLabel: 'Festive Indian',
                    dressCodeColors: ['#b48b47', '#414e31', '#fbf5e6']
                  }
                ]
              })
            }
          >
            <Plus size={16} /> Add Celebration Card
          </button>
        </section>
      )}

      {/* TAB 3: PRE-WEDDING PHOTOS */}
      {tab === 'photos' && (
        <section className="paper-panel" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="heading-display" style={{ fontSize: '1.15rem' }}>Pre-Wedding Shoot</h2>
            <button
              type="button"
              className="btn-gold-outline"
              style={{ padding: '4px 10px', fontSize: '0.8rem' }}
              onClick={() =>
                setDraft({
                  ...draft,
                  preWeddingPhotos: [
                    ...(draft.preWeddingPhotos || []),
                    {
                      id: `pw-${Date.now()}`,
                      label: `Pre-Wedding Photo ${(draft.preWeddingPhotos?.length || 0) + 1}`,
                      src: '/assets/prewedding-1.jpg',
                      caption: 'New Moment'
                    }
                  ]
                })
              }
            >
              <Plus size={13} /> Add Frame
            </button>
          </div>

          {(draft.preWeddingPhotos || []).map((photo, idx) => (
            <div
              key={photo.id}
              style={{
                display: 'flex',
                gap: '10px',
                padding: '10px',
                borderRadius: '12px',
                border: '1px solid var(--gold-line)',
                background: '#fffdf7',
                alignItems: 'center'
              }}
            >
              <img
                src={resolveMediaUrl(photo.src)}
                alt={photo.label}
                style={{ width: '64px', height: '84px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--gold-line)' }}
              />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <input
                  className="field-input"
                  placeholder="Caption"
                  value={photo.caption || ''}
                  onChange={(e) => {
                    const next = [...draft.preWeddingPhotos];
                    next[idx] = { ...next[idx], caption: e.target.value };
                    setDraft({ ...draft, preWeddingPhotos: next });
                  }}
                />
                <div style={{ display: 'flex', gap: '6px' }}>
                  <label className="btn-gold-outline" style={{ padding: '5px 10px', fontSize: '0.78rem', flex: 1 }}>
                    <ImagePlus size={13} />
                    <span>{uploadingSlotId === photo.id ? 'Uploading...' : 'Replace Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => handleUploadPreWedding(photo.id, e.target.files?.[0])}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn-gold-outline"
                    style={{ padding: '5px 9px' }}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        preWeddingPhotos: draft.preWeddingPhotos.filter((_, i) => i !== idx)
                      })
                    }
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* TAB 4: GUEST RSVPs, WISHES & ALBUM */}
      {tab === 'guests' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="paper-panel">
            <h2 className="heading-display" style={{ fontSize: '1.12rem', marginBottom: '8px' }}>
              Submitted RSVPs ({rsvps.length})
            </h2>
            {rsvps.length === 0 ? (
              <p className="body-muted" style={{ margin: 0 }}>No RSVPs submitted yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {rsvps.map((r) => (
                  <div key={r._id} className="rsvp-contact-row">
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--olive-dark)' }}>
                        {r.guestName} ({r.guestCount} {r.guestCount === 1 ? 'guest' : 'guests'})
                      </div>
                      <div className="body-muted" style={{ fontSize: '0.84rem' }}>
                        {r.phone} · {r.attending === 'attending' ? 'Attending' : 'Declined'}
                      </div>
                      {r.note && <div className="body-muted" style={{ fontSize: '0.84rem', fontStyle: 'italic' }}>{r.note}</div>}
                    </div>
                    <button
                      type="button"
                      className="btn-gold-outline"
                      style={{ padding: '6px 8px' }}
                      onClick={() => handleDeleteRecord('rsvps', r._id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="paper-panel">
            <h2 className="heading-display" style={{ fontSize: '1.12rem', marginBottom: '8px' }}>
              Guest Wishes ({wishes.length})
            </h2>
            {wishes.length === 0 ? (
              <p className="body-muted" style={{ margin: 0 }}>No wishes yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {wishes.map((w) => (
                  <div key={w._id} className="rsvp-contact-row">
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--olive-dark)' }}>{w.guestName}</div>
                      <div className="body-muted" style={{ fontSize: '0.88rem' }}>{w.message}</div>
                    </div>
                    <button
                      type="button"
                      className="btn-gold-outline"
                      style={{ padding: '6px 8px' }}
                      onClick={() => handleDeleteRecord('wishes', w._id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="paper-panel">
            <h2 className="heading-display" style={{ fontSize: '1.12rem', marginBottom: '8px' }}>
              Shared Album Photos ({albumPhotos.length})
            </h2>
            {albumPhotos.length === 0 ? (
              <p className="body-muted" style={{ margin: 0 }}>No guest photos uploaded yet.</p>
            ) : (
              <div className="gallery-grid">
                {albumPhotos.map((p) => (
                  <div className="gallery-tile" key={p._id} style={{ position: 'relative' }}>
                    <img src={resolveMediaUrl(p.url)} alt={p.originalName || 'Guest photo'} />
                    <button
                      type="button"
                      className="modal-close-btn"
                      style={{ top: '6px', right: '6px', width: '28px', height: '28px' }}
                      onClick={() => handleDeleteRecord('photos', p._id)}
                      aria-label="Delete photo"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
