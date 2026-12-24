import React, { useEffect, useState } from 'react';
import { Calendar, ChevronRight, FolderHeart, Trash2 } from 'lucide-react';
import { dogzyApi } from '../api/dogzyApi';
import { ConfirmModal, SectionHeader } from '../components/GlassUI';

export function RecordsPage({ session, showBack = false, onBack }) {
  const [records, setRecords] = useState([]);
  const [selected, setSelected] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!session.email) {
        setError('Session expired. Please login again.');
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      setError('');
      try {
        const res = await dogzyApi.getHealthRecords(session.email);
        if (!active) return;
        if (res.status && Array.isArray(res.data)) {
          setRecords(
            res.data.map((item, idx) => ({
              id: `${item.created_at}-${idx}`,
              diseaseName: item.disease_name,
              likelihood: Number(item.likelihood),
              date: item.created_at,
              symptoms: item.symptoms || [],
              precautions: item.precautions || [],
            }))
          );
        } else {
          setError('Failed to load health records');
        }
      } catch (err) {
        if (active) setError(err.message || 'Server error. Try again.');
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [session.email]);

  if (selected) {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <SectionHeader title="Health Report" showBack onBack={() => setSelected(null)} />
          <button
            type="button"
            className="glass-back-btn"
            style={{ color: '#eb5294' }}
            onClick={() => setConfirmDelete(true)}
            aria-label="Delete record"
          >
            <Trash2 size={16} />
          </button>
        </div>

        <div className="glass-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Disease</div>
          <div style={{ fontSize: 19, fontWeight: 700, marginTop: 4 }}>{selected.diseaseName}</div>
        </div>

        <div className="glass-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Likelihood</div>
          <div style={{ fontSize: 19, fontWeight: 700, color: 'var(--accent-purple)', marginTop: 4 }}>
            {selected.likelihood.toFixed(2)}%
          </div>
        </div>

        <div className="glass-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Date</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>{selected.date}</div>
        </div>

        <div className="glass-card" style={{ padding: 16 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 700 }}>Symptoms</h3>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 14 }}>
            {selected.symptoms.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        <div className="glass-card" style={{ padding: 16 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 700 }}>Precautions</h3>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 14 }}>
            {selected.precautions.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        <ConfirmModal
          open={confirmDelete}
          title="Delete Health Record?"
          message="This action cannot be undone."
          confirmLabel="Delete"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            setRecords((prev) => prev.filter((r) => r.id !== selected.id));
            setSelected(null);
            setConfirmDelete(false);
          }}
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <SectionHeader title="Health Records" subtitle="Saved AI skin reports & history" showBack={showBack} onBack={onBack} />

      {isLoading ? (
        <div className="glass-card" style={{ padding: 28, textAlign: 'center', fontSize: 14, color: 'var(--text-secondary)' }}>
          Loading Health Records...
        </div>
      ) : error ? (
        <div className="glass-card" style={{ padding: 20, textAlign: 'center', color: '#dc2626', fontWeight: 600 }}>
          {error}
        </div>
      ) : records.length === 0 ? (
        <div className="glass-card" style={{ padding: 32, textAlign: 'center', display: 'grid', gap: 8, justifyItems: 'center' }}>
          <FolderHeart size={36} color="#6b42eb" />
          <div style={{ fontSize: 17, fontWeight: 700 }}>No health records found</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Run an AI skin scan and save the report to see it here.
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {records.map((rec) => (
            <div
              key={rec.id}
              className="glass-card glass-card--interactive"
              onClick={() => setSelected(rec)}
              style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 17, fontWeight: 700 }}>{rec.diseaseName}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                  <Calendar size={12} />
                  <span>{rec.date}</span>
                </div>
              </div>
              <span
                className="glass-capsule"
                style={{ padding: '6px 12px', fontSize: 13, fontWeight: 700, color: 'var(--accent-purple)' }}
              >
                {Math.round(rec.likelihood)}%
              </span>
              <ChevronRight size={16} color="var(--text-secondary)" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
