import React from 'react';
import {
  PawPrint,
  Sparkles,
  Utensils,
  Heart,
  ArrowRight,
  ScanLine,
  Syringe,
  Scissors,
  ShieldCheck,
} from 'lucide-react';
import { DOG_BREEDS } from '../data/dogzyData';

export function WelcomePage({ onGetStarted, onSignUp }) {
  const previewBreeds = DOG_BREEDS.slice(0, 4);

  return (
    <div className="landing-shell">
      {/* Web Top Navigation Bar */}
      <header
        className="glass-capsule"
        style={{
          padding: '10px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src={`${import.meta.env.BASE_URL}assets/Logo.png`} alt="Dogzy" style={{ width: 32, height: 32, objectFit: 'contain' }} />
          <span style={{ fontSize: 19, fontWeight: 800, letterSpacing: '-0.02em' }}>Dogzy</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            onClick={onGetStarted}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--text-primary)',
              fontSize: 14,
              fontWeight: 600,
              padding: '8px 14px',
              cursor: 'pointer',
            }}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={onSignUp}
            style={{
              border: 'none',
              borderRadius: 9999,
              background: 'var(--obsidian)',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
              padding: '9px 18px',
              cursor: 'pointer',
            }}
          >
            Create Account
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">
        <div>
          <span
            className="glass-capsule"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '7px 14px',
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--accent-purple)',
              marginBottom: 18,
            }}
          >
            <PawPrint size={14} /> AI-POWERED PET CARE
          </span>

          <h1
            style={{
              margin: '0 0 14px',
              fontSize: 'clamp(34px, 4.6vw, 54px)',
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
            }}
          >
            Care that feels
            <br />
            like home.
          </h1>

          <p
            style={{
              margin: '0 0 24px',
              fontSize: 16,
              lineHeight: 1.6,
              color: 'var(--text-secondary)',
              maxWidth: 520,
            }}
          >
            Screen skin conditions with AI, follow breed-specific diet plans, track vaccinations, and keep your dog’s health records in one clean Liquid Glass web app.
          </p>

          <div
            className="landing-hero-actions"
            style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 22 }}
          >
            <button
              type="button"
              className="glass-btn-primary"
              style={{ width: 'auto', padding: '14px 26px' }}
              onClick={onGetStarted}
            >
              <span>Get Started</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              className="glass-capsule"
              onClick={onSignUp}
              style={{
                padding: '14px 22px',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
                color: 'var(--text-primary)',
              }}
            >
              Register Pet
            </button>
          </div>

          <div
            className="landing-hero-pills"
            style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}
          >
            <span className="glass-capsule" style={{ padding: '6px 12px', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Sparkles size={13} color="#14b8e6" /> Instant AI Scan
            </span>
            <span className="glass-capsule" style={{ padding: '6px 12px', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Utensils size={13} color="#6b42eb" /> Tailored Diet
            </span>
            <span className="glass-capsule" style={{ padding: '6px 12px', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Heart size={13} color="#eb5294" /> Health History
            </span>
          </div>
        </div>

        {/* Hero Dog Card */}
        <div
          className="glass-card"
          style={{
            padding: 20,
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: '100%',
              height: 360,
              borderRadius: 22,
              overflow: 'hidden',
              background: 'linear-gradient(180deg, rgba(214,242,255,0.6), rgba(235,219,252,0.5))',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}assets/Background.png`}
              alt="Dogzy companion"
              className="dog-peek-anim"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 72%' }}
            />
          </div>

          <div
            className="glass-capsule"
            style={{
              marginTop: -22,
              padding: '10px 18px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 13,
              fontWeight: 700,
              zIndex: 2,
            }}
          >
            <ShieldCheck size={16} color="#14b899" />
            <span>Synced with your Dogzy account</span>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section style={{ marginBottom: 42 }}>
        <h2 style={{ margin: '0 0 16px', fontSize: 22, fontWeight: 800 }}>Everything your dog needs</h2>
        <div className="landing-features-grid">
          <FeatureBox
            Icon={ScanLine}
            color="#6b42eb"
            title="AI Skin Detection"
            desc="Upload a skin photo and review likely conditions, symptoms, and precautions."
          />
          <FeatureBox
            Icon={Utensils}
            color="#14b8e6"
            title="Smart Diet Plans"
            desc="Breed-specific daily portions, recommended foods, and items to avoid."
          />
          <FeatureBox
            Icon={Syringe}
            color="#14b899"
            title="Vaccination Guide"
            desc="Stay informed on core vaccines and lifestyle considerations by breed."
          />
          <FeatureBox
            Icon={Scissors}
            color="#eb5294"
            title="Grooming & Breeds"
            desc="Step-by-step coat, nail, ear, and dental care plus 12+ breed profiles."
          />
        </div>
      </section>

      {/* Popular Breeds Strip */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Popular Breeds</h2>
          <button
            type="button"
            onClick={onGetStarted}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--accent-purple)',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Explore all →
          </button>
        </div>

        <div className="landing-features-grid">
          {previewBreeds.map((b) => (
            <div
              key={b.name}
              className="glass-card glass-card--interactive"
              onClick={onGetStarted}
              style={{ overflow: 'hidden', borderRadius: 22 }}
            >
              <img src={b.image} alt={b.name} style={{ width: '100%', height: 150, objectFit: 'cover', display: 'block' }} />
              <div style={{ padding: '12px 14px', fontSize: 14, fontWeight: 700 }}>{b.name}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function FeatureBox({ Icon, color, title, desc }) {
  return (
    <div className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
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
      <div style={{ fontSize: 16, fontWeight: 700 }}>{title}</div>
      <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{desc}</p>
    </div>
  );
}
