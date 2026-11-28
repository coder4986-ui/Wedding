import { NavLink } from 'react-router-dom';
import { Camera, HeartHandshake, ScrollText } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export function BottomNav() {
  const { t } = useLanguage();

  return (
    <nav className="bottom-nav" aria-label="Invitation pages">
      <NavLink
        to="/"
        end
        className={({ isActive }) => `bottom-nav__link ${isActive ? 'is-active' : ''}`}
      >
        <ScrollText size={18} />
        <span>{t.navInvite}</span>
      </NavLink>
      <NavLink
        to="/wishes"
        className={({ isActive }) => `bottom-nav__link ${isActive ? 'is-active' : ''}`}
      >
        <HeartHandshake size={18} />
        <span>{t.navWishes}</span>
      </NavLink>
      <NavLink
        to="/photos"
        className={({ isActive }) => `bottom-nav__link ${isActive ? 'is-active' : ''}`}
      >
        <Camera size={18} />
        <span>{t.navPhotos}</span>
      </NavLink>
    </nav>
  );
}
