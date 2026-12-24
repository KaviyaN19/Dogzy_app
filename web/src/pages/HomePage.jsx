import React from 'react';
import {
  PawPrint,
  Heart,
  ScanLine,
  Utensils,
  Syringe,
  Scissors,
  FolderHeart,
  ArrowUpRight,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export function HomePage({ session, onNavigate }) {
  const petName = session.petName || 'Your Pet';
  const petBreed = session.petBreed || 'Breed';
  const petAge = session.petAge || '-';

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* Mobile Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            className="glass-capsule"
            style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <PawPrint size={18} color="#6b42eb" />
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.02em' }}>Dogzy</div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500 }}>Smart Pet Companion</div>
          </div>
        </div>

        <span
          className="glass-capsule"
          style={{
            padding: '6px 12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          <span style={{ width: 7, height: 7, borderRadius: 9999, background: 'var(--accent-teal)' }} />
          Healthy
        </span>
      </div>

      {/* Pet Passport Card */}
      <div className="glass-card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: 9999,
            overflow: 'hidden',
            border: '2px solid var(--accent-purple)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255,255,255,0.75)',
            flexShrink: 0,
          }}
        >
          {session.petImageURL ? (
            <img src={session.petImageURL} alt={petName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <PawPrint size={24} color="#6b42eb" />
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 19, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {petName}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {petBreed} • <strong style={{ color: 'var(--accent-purple)' }}>{petAge} yrs</strong>
          </div>
        </div>

        <div
          className="glass-capsule"
          style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-pink)' }}
        >
          <Heart size={17} fill="currentColor" />
        </div>
      </div>

      {/* Featured AI Skin Scanner Hero */}
      <div
        className="glass-card glass-card--interactive"
        onClick={() => onNavigate('scan')}
        style={{
          padding: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          background: 'linear-gradient(135deg, rgba(107,66,235,0.12) 0%, rgba(20,184,230,0.10) 100%)',
        }}
      >
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--accent-purple)' }}>
            <Sparkles size={12} /> AI DIAGNOSTICS
          </div>
          <h2 style={{ margin: '6px 0', fontSize: 22, fontWeight: 800, lineHeight: 1.15 }}>
            Skin Disease Scanner
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--text-secondary)' }}>
            Upload a photo for instant AI skin insights
          </p>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 9999,
              background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-cyan))',
              color: '#fff',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            Start Scan <ArrowUpRight size={13} />
          </span>
        </div>

        <div
          className="glass-capsule"
          style={{
            width: 78,
            height: 78,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-purple)',
          }}
        >
          <ScanLine size={34} />
        </div>
      </div>

      {/* 2x2 Bento Grid */}
      <div className="bento-grid-2">
        <BentoTile
          Icon={Utensils}
          title="Diet Plan"
          subtitle="Tailored meals"
          color="#6b42eb"
          onClick={() => onNavigate('diet')}
        />
        <BentoTile
          Icon={Syringe}
          title="Vaccines"
          subtitle="Shot tracker"
          color="#14b8e6"
          onClick={() => onNavigate('vaccines')}
        />
        <BentoTile
          Icon={Scissors}
          title="Grooming"
          subtitle="Coat & paws"
          color="#eb5294"
          onClick={() => onNavigate('care')}
        />
        <BentoTile
          Icon={FolderHeart}
          title="Records"
          subtitle="Saved reports"
          color="#14b899"
          onClick={() => onNavigate('records')}
        />
      </div>

      {/* Explore Breeds Banner */}
      <div
        className="glass-card glass-card--interactive"
        onClick={() => onNavigate('breeds')}
        style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 16,
            background: 'rgba(240, 143, 36, 0.14)',
            color: 'var(--accent-amber)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <PawPrint size={22} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 700 }}>Explore Dog Breeds</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Origins, temperament, diet &amp; care guides
          </div>
        </div>
        <ChevronRight size={18} color="var(--text-secondary)" />
      </div>
    </div>
  );
}

function BentoTile({ Icon, title, subtitle, color, onClick }) {
  return (
    <div
      className="glass-card glass-card--interactive"
      onClick={onClick}
      style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            background: `${color}1f`,
            color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon size={20} />
        </div>
        <ArrowUpRight size={15} color="var(--text-secondary)" />
      </div>
      <div>
        <div style={{ fontSize: 16, fontWeight: 700 }}>{title}</div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{subtitle}</div>
      </div>
    </div>
  );
}
