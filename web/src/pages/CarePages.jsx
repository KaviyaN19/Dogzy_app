import React, { useEffect, useState } from 'react';
import {
  Search,
  ChevronRight,
  Globe,
  Heart,
  Scale,
  Sparkles,
  Syringe,
  Utensils,
  Scissors,
  Leaf,
  AlertOctagon,
  PawPrint,
  CheckCircle2,
} from 'lucide-react';
import { dogzyApi } from '../api/dogzyApi';
import { BREED_DETAILS, DOG_BREEDS, GROOMING_TIPS, VACCINATION_TIPS } from '../data/dogzyData';
import { SectionHeader } from '../components/GlassUI';

export function DietPlanPage({ session, onBack }) {
  const breed = session.petBreed || 'Labrador Retriever';
  const [plan, setPlan] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      setError('');
      try {
        const res = await dogzyApi.getDietPlan(breed);
        if (active) setPlan(res);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load diet plan');
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [breed]);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <SectionHeader title="Diet Plan" subtitle="Personalized nutrition for your pet" showBack onBack={onBack} />

      <div>
        <span className="glass-capsule" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 16px', fontWeight: 700, fontSize: 14 }}>
          <PawPrint size={15} color="#6b42eb" /> {breed}
        </span>
      </div>

      {isLoading ? (
        <div className="glass-card" style={{ padding: 28, textAlign: 'center', color: 'var(--text-secondary)' }}>
          Loading diet plan...
        </div>
      ) : error ? (
        <div className="glass-card" style={{ padding: 18, color: '#dc2626', fontWeight: 600 }}>{error}</div>
      ) : plan ? (
        <div style={{ display: 'grid', gap: 14 }}>
          <div className="glass-card" style={{ padding: 18 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Utensils size={16} color="#6b42eb" /> Daily Portion Guide
            </h3>
            <p style={{ margin: '0 0 10px', fontSize: 14 }}>{plan.portion_guide}</p>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 14 }}>
              {(plan.portion_details || []).map((d) => <li key={d}>{d}</li>)}
            </ul>
          </div>

          <div className="glass-card" style={{ padding: 18 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Leaf size={16} color="#14b899" /> Recommended Foods
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 14 }}>
              {(plan.recommended_foods || []).map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>

          <div className="glass-card" style={{ padding: 18 }}>
            <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertOctagon size={16} color="#eb5294" /> Foods to Avoid
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 14 }}>
              {(plan.foods_to_avoid || []).map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
        </div>
      ) : null}

      <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center' }}>
        Always consult your veterinarian before changing your dog’s diet.
      </p>
    </div>
  );
}

export function VaccinationsPage({ session, onBack }) {
  const breed = session.petBreed || 'Labrador Retriever';
  const tips = VACCINATION_TIPS[breed] || VACCINATION_TIPS['Labrador Retriever'];

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <SectionHeader title="Vaccination Tips" subtitle="Breed-based vaccination awareness" showBack onBack={onBack} />

      <div className="glass-card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 9999,
            background: 'rgba(107,66,235,0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-purple)',
          }}
        >
          <PawPrint size={18} />
        </div>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Selected Breed</div>
          <div style={{ fontSize: 16, fontWeight: 700 }}>{breed}</div>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 18, display: 'grid', gap: 12 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Key Considerations</h3>
        {tips.map((t) => (
          <div key={t} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, lineHeight: 1.45 }}>
            <CheckCircle2 size={16} color="#6b42eb" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{t}</span>
          </div>
        ))}
      </div>

      <div className="glass-card" style={{ padding: 14, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
        The following information is provided for general educational awareness only. Always consult a licensed veterinarian before making medical decisions.
      </div>
    </div>
  );
}

export function BreedsPage({ onBack }) {
  const [query, setQuery] = useState('');
  const [selectedBreed, setSelectedBreed] = useState(null);
  const [tab, setTab] = useState('overview');

  if (selectedBreed) {
    const info = BREED_DETAILS[selectedBreed] || BREED_DETAILS['Golden Retriever'];
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div style={{ position: 'relative', borderRadius: 28, overflow: 'hidden', height: 270, border: '1.2px solid rgba(255,255,255,0.9)' }}>
          <img src={info.image} alt={info.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(0,0,0,0.22) 0%, transparent 45%, rgba(0,0,0,0.75) 100%)',
            }}
          />
          <button
            type="button"
            className="glass-back-btn"
            style={{ position: 'absolute', top: 14, left: 14 }}
            onClick={() => {
              setSelectedBreed(null);
              setTab('overview');
            }}
          >
            ‹
          </button>
          <div style={{ position: 'absolute', bottom: 18, left: 18, color: '#fff' }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', opacity: 0.85 }}>BREED GUIDE</div>
            <h1 style={{ margin: '2px 0 0', fontSize: 28, fontWeight: 800 }}>{info.name}</h1>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          <StatPill Icon={Globe} label="Origin" value={info.origin} />
          <StatPill Icon={Heart} label="Lifespan" value={info.lifespan} />
          <StatPill Icon={Scale} label="Size" value={info.size} />
        </div>

        <div className="glass-capsule" style={{ display: 'flex', padding: 5, gap: 4 }}>
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'vaccines', label: 'Vaccines' },
            { id: 'diet', label: 'Diet' },
            { id: 'grooming', label: 'Grooming' },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setTab(s.id)}
              style={{
                flex: 1,
                padding: '10px 8px',
                borderRadius: 9999,
                border: 'none',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 700,
                background: tab === s.id ? 'linear-gradient(135deg, var(--accent-purple), var(--accent-cyan))' : 'transparent',
                color: tab === s.id ? '#fff' : 'var(--text-secondary)',
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="glass-card" style={{ padding: 18 }}>
          {tab === 'overview' && (
            <>
              <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={16} color="#6b42eb" /> Temperament
              </h3>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{info.temperament}</p>
            </>
          )}
          {tab === 'vaccines' && (
            <>
              <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Syringe size={16} color="#6b42eb" /> Vaccination Schedule
              </h3>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{info.vaccination}</p>
            </>
          )}
          {tab === 'diet' && (
            <>
              <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Utensils size={16} color="#6b42eb" /> Diet Plan
              </h3>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{info.diet}</p>
            </>
          )}
          {tab === 'grooming' && (
            <>
              <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Scissors size={16} color="#6b42eb" /> Grooming Tips
              </h3>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{info.grooming}</p>
            </>
          )}
        </div>
      </div>
    );
  }

  const filtered = DOG_BREEDS.filter((b) => b.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <SectionHeader title="Dog Breeds" subtitle="Tap any breed to explore its care guide" showBack onBack={onBack} />

      <div className="glass-field">
        <Search size={16} color="#6b42eb" />
        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search breeds..." />
      </div>

      <div className="breeds-grid">
        {filtered.map((b) => (
          <div
            key={b.name}
            className="glass-card--interactive"
            onClick={() => setSelectedBreed(b.name)}
            style={{
              position: 'relative',
              height: 170,
              borderRadius: 22,
              overflow: 'hidden',
              border: '1.1px solid rgba(255,255,255,0.88)',
              boxShadow: '0 10px 24px rgba(0,0,0,0.08)',
            }}
          >
            <img src={b.image} alt={b.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: '10px 12px',
                background: 'rgba(17, 24, 39, 0.55)',
                backdropFilter: 'blur(12px)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.name}</span>
              <ChevronRight size={14} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GroomingPage({ showBack = false, onBack }) {
  const [selected, setSelected] = useState(null);

  if (selected) {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <SectionHeader title={selected.title} subtitle={selected.short} showBack onBack={() => setSelected(null)} />

        <div className="glass-card" style={{ padding: 18, display: 'grid', gap: 14 }}>
          <div>
            <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 700 }}>Overview</h3>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{selected.detail}</p>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(0,0,0,0.08)', margin: 0 }} />

          <div>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 700 }}>Steps</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              {selected.steps.map((step, i) => (
                <div key={step} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14 }}>
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 9999,
                      background: 'var(--accent-purple)',
                      color: '#fff',
                      fontSize: 12,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(0,0,0,0.08)', margin: 0 }} />

          <div>
            <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 700 }}>Recommended Tools</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {selected.recommended.map((tool) => (
                <span key={tool} className="glass-capsule" style={{ padding: '6px 12px', fontSize: 12, fontWeight: 600, color: 'var(--accent-purple)' }}>
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <SectionHeader title="Grooming & Care" subtitle="General grooming care for all dogs" showBack={showBack} onBack={onBack} />
      <div style={{ display: 'grid', gap: 12 }}>
        {GROOMING_TIPS.map((tip) => (
          <div
            key={tip.id}
            className="glass-card glass-card--interactive"
            onClick={() => setSelected(tip)}
            style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 14 }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 16,
                background: 'linear-gradient(135deg, rgba(235,82,148,0.16), rgba(107,66,235,0.12))',
                color: 'var(--accent-purple)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Scissors size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{tip.title}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{tip.short}</div>
            </div>
            <ChevronRight size={16} color="var(--text-secondary)" />
          </div>
        ))}
      </div>
    </div>
  );
}

function StatPill({ Icon, label, value }) {
  return (
    <div className="glass-card" style={{ padding: '10px 8px', textAlign: 'center', borderRadius: 18 }}>
      <Icon size={14} color="#6b42eb" style={{ marginBottom: 4 }} />
      <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{label}</div>
      <div style={{ fontSize: 12, fontWeight: 700 }}>{value}</div>
    </div>
  );
}
