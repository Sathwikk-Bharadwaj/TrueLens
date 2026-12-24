import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import './Navbar.css';

export default function Navbar({ status }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const links = [
    { to: '/', label: 'Home' },
    { to: '/analyze', label: 'Analyze' },
    { to: '/history', label: 'History' },
    { to: '/about', label: 'About' },
  ];

  return (
    <nav className="navbar no-print" role="navigation" aria-label="Main navigation">
      <div className="navbar__inner">
        <Link to="/" className="navbar__brand" aria-label="TrueLens Home">
          <svg className="navbar__logo-icon" width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="14" cy="14" r="12" stroke="var(--cerulean)" strokeWidth="1.5" fill="none"/>
            <circle cx="14" cy="14" r="7" stroke="var(--rose)" strokeWidth="1" fill="none"/>
            <circle cx="14" cy="14" r="3" fill="var(--cerulean)"/>
          </svg>
          <span className="navbar__brand-text">TRUELENS</span>
        </Link>

        <div className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}>
          {links.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`navbar__link ${location.pathname === to ? 'navbar__link--active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="navbar__right">
          <StatusIndicator status={status} />
          <button
            className="navbar__menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </nav>
  );
}

function StatusIndicator({ status }) {
  const labels = {
    connected: 'Service Online',
    connecting: 'Connecting…',
    unavailable: 'Service Offline',
  };
  return (
    <div className={`status-indicator status-indicator--${status}`} title={labels[status]} role="status" aria-live="polite">
      <span className="status-indicator__dot" aria-hidden="true" />
      <span className="status-indicator__label">{labels[status]}</span>
    </div>
  );
}
