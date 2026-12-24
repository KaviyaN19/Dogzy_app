import React, { useEffect, useRef, useState } from 'react';
import { Camera, PawPrint, User } from 'lucide-react';
import { dogzyApi } from '../api/dogzyApi';
import { ConfirmModal } from '../components/GlassUI';

export function ProfilePage({ session, onUpdateSession, onLogout }) {
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    fullName: session.fullName || '',
    email: session.email || '',
    mobile: '',
    petName: session.petName || '',
    petAge: session.petAge || '',
    petWeight: '',
    petBreed: session.petBreed || '',
  });
  const [profileImageURL, setProfileImageURL] = useState(session.petImageURL || '');
  const [pickedFile, setPickedFile] = useState(null);
  const [pickedPreview, setPickedPreview] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [showLogout, setShowLogout] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!session.email) return;
      try {
        const res = await dogzyApi.getProfile(session.email);
        if (!active || !res.status || !res.data) return;
        const d = res.data;
        setForm({
          fullName: d.full_name || '',
          email: d.email || session.email,
          mobile: d.mobile || '',
          petName: d.pet_name || '',
          petAge: String(d.pet_age ?? ''),
          petWeight: d.pet_weight || '',
          petBreed: d.pet_breed || '',
        });
        setProfileImageURL(d.profile_image || '');
        onUpdateSession({
          fullName: d.full_name || '',
          petName: d.pet_name || '',
          petAge: String(d.pet_age ?? ''),
          petBreed: d.pet_breed || '',
          petImageURL: d.profile_image || '',
        });
      } catch {
        // Keep cached session values if backend is unreachable
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [session.email]);

  async function handleSaveOrEdit() {
    if (!isEditing) {
      setIsEditing(true);
      setStatusMsg('');
      return;
    }

    setIsLoading(true);
    setStatusMsg('');
    try {
      const res = await dogzyApi.updateProfile(
        {
          email: session.email,
          full_name: form.fullName,
          mobile: form.mobile,
          pet_name: form.petName,
          pet_age: form.petAge,
          pet_weight: form.petWeight,
          pet_breed: form.petBreed,
        },
        pickedFile
      );
      if (res.status) {
        onUpdateSession({
          fullName: form.fullName,
          petName: form.petName,
          petAge: form.petAge,
          petBreed: form.petBreed,
          petImageURL: pickedPreview || profileImageURL,
        });
        setStatusMsg(res.message || 'Profile updated successfully');
        setIsEditing(false);
      } else {
        setStatusMsg(res.message || 'Update failed');
      }
    } catch (err) {
      setStatusMsg(err.message || 'Server error');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDeleteAccount() {
    setShowDelete(false);
    setIsLoading(true);
    try {
      const res = await dogzyApi.deleteAccount(session.email);
      if (res.status) {
        onLogout();
      } else {
        setStatusMsg(res.message || 'Failed to delete account');
      }
    } catch (err) {
      setStatusMsg(err.message || 'Server error');
    } finally {
      setIsLoading(false);
    }
  }

  const avatarSrc = pickedPreview || profileImageURL;

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Profile</h1>
        <button
          type="button"
          className="glass-capsule"
          disabled={isLoading}
          onClick={handleSaveOrEdit}
          style={{
            padding: '8px 18px',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            background: isEditing ? 'var(--accent-purple)' : undefined,
            color: isEditing ? '#fff' : 'var(--accent-purple)',
          }}
        >
          {isEditing ? 'Save' : 'Edit'}
        </button>
      </div>

      {/* Avatar */}
      <div style={{ textAlign: 'center' }}>
        <div
          onClick={() => isEditing && fileRef.current?.click()}
          style={{
            position: 'relative',
            width: 112,
            height: 112,
            margin: '0 auto 10px',
            borderRadius: 9999,
            padding: 3,
            background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-cyan))',
            cursor: isEditing ? 'pointer' : 'default',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: 9999,
              overflow: 'hidden',
              background: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {avatarSrc ? (
              <img src={avatarSrc} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <User size={40} color="var(--text-secondary)" />
            )}
          </div>
          {isEditing && (
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: 30,
                height: 30,
                borderRadius: 9999,
                background: 'var(--accent-purple)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px solid #fff',
              }}
            >
              <Camera size={14} />
            </div>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setPickedFile(file);
            setPickedPreview(URL.createObjectURL(file));
          }}
        />
        <div style={{ fontSize: 20, fontWeight: 700 }}>{form.fullName || 'Dogzy Member'}</div>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{form.email}</div>
      </div>

      {statusMsg && (
        <div className="glass-card" style={{ padding: 12, textAlign: 'center', fontSize: 13, fontWeight: 600 }}>
          {statusMsg}
        </div>
      )}

      <div className="glass-card" style={{ padding: 18, display: 'grid', gap: 12 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <User size={16} color="#6b42eb" /> Personal Information
        </h3>
        <ProfileRow label="Name" value={form.fullName} editable={isEditing} onChange={(v) => setForm((f) => ({ ...f, fullName: v }))} />
        <ProfileRow label="Mobile" value={form.mobile} editable={isEditing} onChange={(v) => setForm((f) => ({ ...f, mobile: v }))} />
      </div>

      <div className="glass-card" style={{ padding: 18, display: 'grid', gap: 12 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          <PawPrint size={16} color="#6b42eb" /> Pet Information
        </h3>
        <ProfileRow label="Pet Name" value={form.petName} editable={isEditing} onChange={(v) => setForm((f) => ({ ...f, petName: v }))} />
        <ProfileRow label="Age" value={form.petAge} editable={isEditing} onChange={(v) => setForm((f) => ({ ...f, petAge: v }))} />
        <ProfileRow label="Weight" value={form.petWeight} editable={isEditing} onChange={(v) => setForm((f) => ({ ...f, petWeight: v }))} />
        <ProfileRow label="Breed" value={form.petBreed} editable={false} />
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        <button
          type="button"
          className="glass-card glass-card--interactive"
          onClick={() => setShowLogout(true)}
          style={{ padding: 15, fontSize: 15, fontWeight: 700, color: 'var(--accent-amber)' }}
        >
          Log out
        </button>

        <button
          type="button"
          onClick={() => setShowDelete(true)}
          style={{
            padding: 15,
            borderRadius: 18,
            border: '1px solid rgba(255,255,255,0.45)',
            background: '#ef4444',
            color: '#fff',
            fontSize: 15,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Delete Account
        </button>
      </div>

      <ConfirmModal
        open={showLogout}
        title="Log out?"
        message="You will be logged out from your account."
        confirmLabel="Log out"
        confirmColor="#f08f24"
        onCancel={() => setShowLogout(false)}
        onConfirm={() => {
          setShowLogout(false);
          onLogout();
        }}
      />

      <ConfirmModal
        open={showDelete}
        title="Delete Account?"
        message="This action is permanent. All your data will be deleted."
        confirmLabel="Delete"
        confirmColor="#ef4444"
        onCancel={() => setShowDelete(false)}
        onConfirm={handleDeleteAccount}
      />
    </div>
  );
}

function ProfileRow({ label, value, editable, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 6, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
      <span style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
      {editable ? (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            textAlign: 'right',
            padding: '6px 10px',
            borderRadius: 10,
            border: '1px solid rgba(107,66,235,0.3)',
            background: 'rgba(255,255,255,0.75)',
            fontSize: 14,
            width: 170,
          }}
        />
      ) : (
        <span style={{ fontSize: 14, fontWeight: 600 }}>{value || '-'}</span>
      )}
    </div>
  );
}
