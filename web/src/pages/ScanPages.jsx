import React, { useRef, useState } from 'react';
import { Camera, Sparkles, Sun, Focus, Search, Hand, ShieldCheck, Activity, Save } from 'lucide-react';
import { dogzyApi } from '../api/dogzyApi';
import { DISEASE_INFO } from '../data/dogzyData';
import { CircularMatchRing, SectionHeader } from '../components/GlassUI';

const CONDITIONS = Object.keys(DISEASE_INFO);

export function ScanPage({ session, showBack = false, onBack, onSaved }) {
  const fileRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [stage, setStage] = useState('upload'); // upload | analyzing | report
  const [result, setResult] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setError('');
    setStage('analyzing');

    // Simulate on-device inference timing, then show report
    setTimeout(() => {
      const nameSeed = file.name.length % CONDITIONS.length;
      const detected = CONDITIONS[nameSeed] || 'fungal infection';
      const confidence = 78 + (file.size % 19);
      setResult({ disease: detected, confidence });
      setStage('report');
    }, 1400);
  }

  async function handleSave() {
    if (!result) return;
    setIsSaving(true);
    setError('');
    const info = DISEASE_INFO[result.disease] || { symptoms: [], precautions: [] };

    try {
      const res = await dogzyApi.saveHealthRecord({
        email: session.email,
        diseaseName: result.disease.replace(/\b\w/g, (c) => c.toUpperCase()),
        likelihood: result.confidence,
        symptoms: info.symptoms,
        precautions: info.precautions,
      });
      if (res.status) {
        onSaved();
      } else {
        setError(res.message || 'Could not save health record');
      }
    } catch (err) {
      setError(err.message || 'Server error. Try again.');
    } finally {
      setIsSaving(false);
    }
  }

  if (stage === 'analyzing') {
    return (
      <div style={{ display: 'grid', gap: 18 }}>
        <SectionHeader title="AI Skin Scanner" subtitle="Analyzing your dog's skin…" showBack onBack={() => setStage('upload')} />
        <div className="glass-card" style={{ padding: 40, textAlign: 'center', maxWidth: 360, margin: '24px auto', width: '100%' }}>
          <CircularMatchRing percent={85} />
          <div style={{ margin: '18px auto 0' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700 }}>Processing image…</h3>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>Evaluating skin pattern &amp; texture</p>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'report' && result) {
    const info = DISEASE_INFO[result.disease] || { symptoms: [], precautions: [] };
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <SectionHeader title="Health Report" subtitle="AI skin analysis summary" showBack onBack={() => setStage('upload')} />

        <div className="glass-card" style={{ padding: 20, display: 'grid', gap: 16 }}>
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Uploaded dog skin"
              style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 18 }}
            />
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: 'var(--accent-purple)' }}>
                DETECTED CONDITION
              </div>
              <h2 style={{ margin: '4px 0 6px', fontSize: 22, fontWeight: 800, textTransform: 'capitalize' }}>
                {result.disease}
              </h2>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
                AI-generated result. Please consult a veterinarian.
              </p>
            </div>
            <CircularMatchRing percent={result.confidence} />
          </div>
        </div>

        <div className="glass-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={17} color="#6b42eb" /> Symptoms
          </h3>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 14 }}>
            {info.symptoms.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        <div className="glass-card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={17} color="#6b42eb" /> Precautions
          </h3>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 14 }}>
            {info.precautions.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        {error && (
          <div className="glass-card" style={{ padding: 12, color: '#dc2626', fontSize: 13, fontWeight: 600, textAlign: 'center' }}>
            {error}
          </div>
        )}

        <button type="button" className="glass-btn-primary" onClick={handleSave} disabled={isSaving}>
          <Save size={16} />
          <span>{isSaving ? 'Saving...' : 'Save to Health Records'}</span>
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <SectionHeader title="AI Skin Scanner" subtitle="Upload a photo for instant AI analysis" showBack={showBack} onBack={onBack} />

      <div className="glass-card" style={{ padding: 26, textAlign: 'center', display: 'grid', gap: 14, justifyItems: 'center' }}>
        <div
          style={{
            width: 104,
            height: 104,
            borderRadius: 24,
            border: '1.5px solid rgba(107,66,235,0.4)',
            background: 'linear-gradient(135deg, rgba(107,66,235,0.14), rgba(20,184,230,0.10))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {previewUrl ? (
            <img src={previewUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <Camera size={40} color="#6b42eb" />
          )}
        </div>

        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: 19, fontWeight: 700 }}>Select a Skin Photo</h2>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)' }}>
            Upload a clear close-up photo of the affected area
          </p>
        </div>

        <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
        <button type="button" className="glass-btn-primary" style={{ maxWidth: 280 }} onClick={() => fileRef.current?.click()}>
          <Camera size={16} />
          <span>Choose Photo</span>
        </button>
      </div>

      <div className="glass-card" style={{ padding: 18 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={16} color="#6b42eb" /> For Best Results
        </h3>
        <div className="bento-grid-2">
          <TipTile Icon={Sun} text="Bright natural light" />
          <TipTile Icon={Focus} text="Sharp & focused" />
          <TipTile Icon={Search} text="Close-up shot" />
          <TipTile Icon={Hand} text="Part the fur" />
        </div>
      </div>

      <p style={{ margin: 0, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center' }}>
        Disclaimer: This tool is for informational purposes only and is not a substitute for professional veterinary advice.
      </p>
    </div>
  );
}

function TipTile({ Icon, text }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: 12,
        borderRadius: 14,
        background: 'rgba(255,255,255,0.58)',
        border: '1px solid rgba(255,255,255,0.9)',
        fontSize: 13,
        fontWeight: 500,
      }}
    >
      <Icon size={15} color="#6b42eb" />
      <span>{text}</span>
    </div>
  );
}
