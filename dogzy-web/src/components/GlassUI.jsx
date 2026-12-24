import React from 'react';
import { ChevronLeft, Home, ScanLine, FolderHeart, Sparkles, User, PawPrint } from 'lucide-react';

export function LiquidBackground() {
  return (
    <div className="liquid-bg" aria-hidden="true">
      <div className="liquid-orb liquid-orb--cyan" />
      <div className="liquid-orb liquid-orb--purple" />
      <div className="liquid-orb liquid-orb--pink" />
    </div>
  );
}

export function SectionHeader({ title, subtitle, showBack = false, onBack }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      {showBack && (
        <button type="button" className="glass-back-btn" onClick={onBack} aria-label="Go back">
          <ChevronLeft size={18} />
        </button>
      )}
      <div>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em' }}>{title}</h1>
        {subtitle && (
          <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

export function CircularMatchRing({ percent }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: 96, height: 96, flexShrink: 0 }}>
      <svg width="96" height="96" viewBox="0 0 96 96" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="48" cy="48" r={radius} fill="none" stroke="rgba(107,66,235,0.14)" strokeWidth="9" />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="url(#dogzyRingGrad)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
        <defs>
          <linearGradient id="dogzyRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6b42eb" />
            <stop offset="100%" stopColor="#14b8e6" />
          </linearGradient>
        </defs>
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={{ fontSize: 19, fontWeight: 700, color: 'var(--accent-purple)' }}>{percent}%</span>
        <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>Match</span>
      </div>
    </div>
  );
}

export function ConfirmModal({ open, title, message, confirmLabel, confirmColor = '#ef4444', onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(17, 24, 39, 0.35)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onClick={onCancel}
    >
      <div
        className="glass-card"
        style={{ maxWidth: 360, width: '100%', padding: 24, textAlign: 'center' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ margin: '0 0 8px', fontSize: 19, fontWeight: 700 }}>{title}</h3>
        <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--text-secondary)' }}>{message}</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: 14,
              border: '1px solid rgba(255,255,255,0.8)',
              background: 'rgba(255,255,255,0.65)',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: 14,
              border: 'none',
              background: confirmColor,
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

const TABS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'scan', label: 'Scan', Icon: ScanLine },
  { id: 'records', label: 'Records', Icon: FolderHeart },
  { id: 'care', label: 'Care', Icon: Sparkles },
  { id: 'profile', label: 'Profile', Icon: User },
];

export function AppShell({ activeTab, onNavigate, children }) {
  return (
    <>
      <header className="top-nav glass-capsule">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => onNavigate('home')}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 9999,
              background: 'rgba(107, 66, 235, 0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-purple)',
            }}
          >
            <PawPrint size={18} />
          </div>
          <span style={{ fontWeight: 800, fontSize: 19, letterSpacing: '-0.02em' }}>Dogzy</span>
        </div>

        <nav className="top-nav-links" aria-label="Main navigation">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-pill ${activeTab === id ? 'active' : ''}`}
              onClick={() => onNavigate(id)}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="app-container">{children}</main>

      <nav className="mobile-tabbar" aria-label="Mobile navigation">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`mobile-tab-btn ${activeTab === id ? 'active' : ''}`}
            onClick={() => onNavigate(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
