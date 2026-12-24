import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, User, Phone, PawPrint, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { dogzyApi } from '../api/dogzyApi';
import { BREED_DETAILS, DOG_BREEDS } from '../data/dogzyData';
import { SectionHeader } from '../components/GlassUI';

export function LoginPage({ onLoginSuccess, onGoSignUp, onGoForgot, onGoHome }) {
  const [email, setEmail] = useState('kaviya@gmail.com');
  const [password, setPassword] = useState('12345678');
  const [showPassword, setShowPassword] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const emailValid = email.trim().toLowerCase().endsWith('@gmail.com');
  const passValid = password.length >= 8;

  async function handleSubmit(e) {
    e.preventDefault();
    setShowRules(true);
    setError('');

    if (!emailValid) {
      setError('Email must end with @gmail.com');
      return;
    }
    if (!passValid) {
      setError('Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);
    try {
      const res = await dogzyApi.login(email, password);
      if (res.status) {
        onLoginSuccess(email.trim());
      } else {
        setError(res.message || 'Login failed');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to server');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="landing-shell" style={{ paddingBottom: 48 }}>
      <AuthTopBar mode="login" onGoHome={onGoHome} onGoLogin={() => {}} onGoSignUp={onGoSignUp} />

      <div className="auth-split">
        {/* Left Web Brand Panel */}
        <div className="glass-card" style={{ padding: 28, display: 'grid', gap: 16 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <div
              className="glass-capsule"
              style={{ width: 46, height: 46, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <PawPrint size={22} color="#6b42eb" />
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-purple)', letterSpacing: '0.08em' }}>
              DOGZY MEMBER PORTAL
            </span>
          </div>

          <h1 style={{ margin: 0, fontSize: 34, fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.02em' }}>
            Welcome back to your pet’s care hub.
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Sign in to view saved AI skin reports, personalized breed diet guides, and vaccination tips synced with your account.
          </p>

          <div
            style={{
              height: 200,
              borderRadius: 20,
              overflow: 'hidden',
              background: 'linear-gradient(180deg, rgba(214,242,255,0.6), rgba(235,219,252,0.5))',
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}assets/Golden Retriever.jpeg`}
              alt="Dogzy pet"
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%' }}
            />
          </div>
        </div>

        {/* Right Web Login Form */}
        <div>
          <form onSubmit={handleSubmit}>
            <div className="glass-card" style={{ padding: 26, marginBottom: 18 }}>
              <h2 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 800 }}>Sign In</h2>
              <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--text-secondary)' }}>
                Enter your registered Gmail and password
              </p>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
            Email
          </label>
          <div className="glass-field" style={{ marginBottom: 12 }}>
            <Mail size={16} color="#6b42eb" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your mail address"
              autoComplete="email"
            />
          </div>
          {showRules && !emailValid && (
            <p style={{ margin: '-6px 0 10px', fontSize: 11, color: '#ef4444', fontWeight: 600 }}>
              Email must end with @gmail.com
            </p>
          )}

          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
            Password
          </label>
          <div className="glass-field">
            <Lock size={16} color="#6b42eb" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)' }}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {showRules && !passValid && (
            <p style={{ margin: '6px 0 0', fontSize: 11, color: '#ef4444', fontWeight: 600 }}>
              Password must be at least 8 characters
            </p>
          )}

          <div style={{ textAlign: 'right', marginTop: 12 }}>
            <button
              type="button"
              onClick={onGoForgot}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--accent-purple)',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Forgot Password?
            </button>
          </div>
        </div>

        {error && (
          <div
            className="glass-card"
            style={{
              padding: '10px 14px',
              marginBottom: 14,
              color: '#dc2626',
              fontSize: 13,
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}

        <button type="submit" className="glass-btn-primary" disabled={isLoading}>
          <ArrowRight size={16} />
          <span>{isLoading ? 'Logging in...' : 'Login'}</span>
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 18 }}>
        <span className="glass-capsule" style={{ display: 'inline-flex', gap: 6, padding: '10px 18px', fontSize: 13 }}>
          <span style={{ color: 'var(--text-secondary)' }}>Don’t have an account?</span>
          <button
            type="button"
            onClick={onGoSignUp}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--accent-purple)',
              fontWeight: 700,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            Sign Up
          </button>
        </span>
      </div>
        </div>
      </div>
    </div>
  );
}

export function SignUpPage({ onBack, onRegistered, onGoHome }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    mobile: '',
    petName: '',
    petAge: '',
    petWeight: '',
    petBreed: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const emailValid = form.email.toLowerCase().endsWith('@gmail.com');
  const lenValid = form.password.length >= 8;
  const upperValid = /[A-Z]/.test(form.password);
  const symbolValid = /[0-9!@#$%^&*()_+=-]/.test(form.password);

  async function handleSubmit(e) {
    e.preventDefault();
    setShowRules(true);
    setError('');

    if (!emailValid) return setError('Email must end with @gmail.com');
    if (!(lenValid && upperValid && symbolValid)) return setError('Password does not meet requirements');
    if (!form.petBreed) return setError('Please select pet breed');

    setIsLoading(true);
    try {
      const res = await dogzyApi.signup(form);
      if (res.status) {
        onRegistered(form.email.trim());
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to server');
    } finally {
      setIsLoading(false);
    }
  }

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="landing-shell" style={{ paddingBottom: 48 }}>
      <AuthTopBar mode="signup" onGoHome={onGoHome} onGoLogin={onBack} onGoSignUp={() => {}} />

      <div style={{ maxWidth: 880, margin: '24px auto 0' }}>
        <SectionHeader
          title="Create Account"
          subtitle="Set up your profile and your dog's details"
          showBack
          onBack={onBack}
        />

        <form onSubmit={handleSubmit}>
          <div className="signup-grid" style={{ marginBottom: 18 }}>
            <div className="glass-card" style={{ padding: 20 }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 700 }}>Account Details</h2>

          <FieldLabel text="Full Name" />
          <div className="glass-field" style={{ marginBottom: 12 }}>
            <User size={15} color="#6b42eb" />
            <input type="text" value={form.fullName} onChange={update('fullName')} placeholder="Enter your name" required />
          </div>

          <FieldLabel text="Email" />
          <div className="glass-field" style={{ marginBottom: 10 }}>
            <Mail size={15} color="#6b42eb" />
            <input type="email" value={form.email} onChange={update('email')} placeholder="Enter your email address" required />
          </div>
          {showRules && (
            <RuleRow valid={emailValid} text="Email must end with @gmail.com" />
          )}

          <FieldLabel text="Password" />
          <div className="glass-field" style={{ marginBottom: 10 }}>
            <Lock size={15} color="#6b42eb" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={update('password')}
              placeholder="Create a Password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-secondary)' }}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {showRules && (
            <div style={{ display: 'grid', gap: 4, marginBottom: 10 }}>
              <RuleRow valid={lenValid} text="At least 8 characters" />
              <RuleRow valid={upperValid} text="One uppercase letter (A–Z)" />
              <RuleRow valid={symbolValid} text="One number or symbol" />
            </div>
          )}

          <FieldLabel text="Mobile Number" />
          <div className="glass-field">
            <Phone size={15} color="#6b42eb" />
            <input type="tel" value={form.mobile} onChange={update('mobile')} placeholder="Enter your Mobile No" required />
          </div>
        </div>

        <div className="glass-card" style={{ padding: 20 }}>
          <h2 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 700 }}>Pet Profile</h2>

          <FieldLabel text="Pet Name" />
          <div className="glass-field" style={{ marginBottom: 12 }}>
            <PawPrint size={15} color="#6b42eb" />
            <input type="text" value={form.petName} onChange={update('petName')} placeholder="e.g., Buddy" required />
          </div>

          <div className="bento-grid-2" style={{ marginBottom: 12 }}>
            <div>
              <FieldLabel text="Pet Age (years)" />
              <div className="glass-field">
                <input type="number" value={form.petAge} onChange={update('petAge')} placeholder="e.g., 2" required />
              </div>
            </div>
            <div>
              <FieldLabel text="Pet Weight" />
              <div className="glass-field">
                <input type="text" value={form.petWeight} onChange={update('petWeight')} placeholder="e.g., 15 kg" required />
              </div>
            </div>
          </div>

          <FieldLabel text="Pet Breed" />
          <div className="glass-field" style={{ marginBottom: 14 }}>
            <select value={form.petBreed} onChange={update('petBreed')} required>
              <option value="">Select your pet breed</option>
              {DOG_BREEDS.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {form.petBreed && BREED_DETAILS[form.petBreed] ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: 10,
                borderRadius: 16,
                background: 'rgba(255,255,255,0.62)',
                border: '1px solid rgba(255,255,255,0.9)',
              }}
            >
              <img
                src={BREED_DETAILS[form.petBreed].image}
                alt={form.petBreed}
                style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover' }}
              />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{form.petBreed}</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  {BREED_DETAILS[form.petBreed].origin} • {BREED_DETAILS[form.petBreed].lifespan}
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 16,
                background: 'rgba(107, 66, 235, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.85)',
                fontSize: 12,
                color: 'var(--text-secondary)',
                lineHeight: 1.45,
              }}
            >
              Selecting your dog’s breed unlocks personalized diet portions, vaccination tips, and care guides.
            </div>
          )}
        </div>
          </div>

        {error && (
          <div className="glass-card" style={{ padding: '10px 14px', marginBottom: 14, color: '#dc2626', fontSize: 13, fontWeight: 600, textAlign: 'center', maxWidth: 420, margin: '0 auto 14px' }}>
            {error}
          </div>
        )}

        <div style={{ maxWidth: 360, margin: '0 auto' }}>
          <button type="submit" className="glass-btn-primary" disabled={isLoading}>
            <span>{isLoading ? 'Registering...' : 'Register'}</span>
          </button>
        </div>
      </form>
      </div>
    </div>
  );
}

export function ForgotPasswordPage({ onBack, onGoHome, onGoSignUp }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');

  const lenOk = newPassword.length >= 8;
  const upperOk = /[A-Z]/.test(newPassword);
  const matchOk = confirmPassword.length > 0 && newPassword === confirmPassword;

  function handleValidate(e) {
    e.preventDefault();
    if (lenOk && upperOk && matchOk) {
      setMessage('Password requirements verified! Returning to login...');
      setTimeout(onBack, 900);
    } else {
      setMessage('Please ensure your password meets all rules and matches.');
    }
  }

  return (
    <div className="landing-shell" style={{ paddingBottom: 48 }}>
      <AuthTopBar mode="forgot" onGoHome={onGoHome} onGoLogin={onBack} onGoSignUp={onGoSignUp} />

      <div className="auth-container" style={{ paddingTop: 24 }}>
        <SectionHeader
          title="Reset Password"
          subtitle="Verify your account and choose a new password"
          showBack
          onBack={onBack}
        />

      <form onSubmit={handleValidate}>
        <div className="glass-card" style={{ padding: 20, marginBottom: 18 }}>
          <FieldLabel text="Full Name" />
          <div className="glass-field" style={{ marginBottom: 12 }}>
            <User size={15} color="#6b42eb" />
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" />
          </div>

          <FieldLabel text="Email ID" />
          <div className="glass-field" style={{ marginBottom: 12 }}>
            <Mail size={15} color="#6b42eb" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="example@mail.com" />
          </div>

          <FieldLabel text="New Password" />
          <div className="glass-field" style={{ marginBottom: 12 }}>
            <Lock size={15} color="#6b42eb" />
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password" />
          </div>

          <FieldLabel text="Confirm New Password" />
          <div className="glass-field" style={{ marginBottom: 12 }}>
            <Lock size={15} color="#6b42eb" />
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" />
          </div>

          {newPassword && (
            <div style={{ display: 'grid', gap: 4 }}>
              <RuleRow valid={lenOk} text="At least 8 characters" />
              <RuleRow valid={upperOk} text="One uppercase letter (A–Z)" />
              <RuleRow valid={matchOk} text="Passwords match" />
            </div>
          )}
        </div>

        {message && (
          <div className="glass-card" style={{ padding: '10px 14px', marginBottom: 14, fontSize: 13, fontWeight: 600, textAlign: 'center' }}>
            {message}
          </div>
        )}

        <button type="submit" className="glass-btn-primary">
          <span>Validate &amp; Update</span>
        </button>
      </form>
      </div>
    </div>
  );
}

function AuthTopBar({ mode, onGoHome, onGoLogin, onGoSignUp }) {
  return (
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
      <button
        type="button"
        onClick={onGoHome}
        style={{
          border: 'none',
          background: 'transparent',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          cursor: 'pointer',
          padding: 0,
          color: 'var(--text-primary)',
        }}
      >
        <img src={`${import.meta.env.BASE_URL}assets/Logo.png`} alt="Dogzy" style={{ width: 30, height: 30, objectFit: 'contain' }} />
        <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>Dogzy</span>
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          type="button"
          onClick={onGoLogin}
          style={{
            border: 'none',
            borderRadius: 9999,
            background: mode === 'login' ? 'var(--obsidian)' : 'transparent',
            color: mode === 'login' ? '#fff' : 'var(--text-primary)',
            fontSize: 13,
            fontWeight: 600,
            padding: '8px 16px',
            cursor: 'pointer',
          }}
        >
          Log In
        </button>
        <button
          type="button"
          onClick={onGoSignUp}
          style={{
            border: 'none',
            borderRadius: 9999,
            background: mode === 'signup' ? 'var(--obsidian)' : 'transparent',
            color: mode === 'signup' ? '#fff' : 'var(--text-primary)',
            fontSize: 13,
            fontWeight: 600,
            padding: '8px 16px',
            cursor: 'pointer',
          }}
        >
          Create Account
        </button>
      </div>
    </header>
  );
}

function FieldLabel({ text }) {
  return (
    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
      {text}
    </label>
  );
}

function RuleRow({ valid, text }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: valid ? 'var(--accent-teal)' : '#ef4444' }}>
      {valid ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
      <span>{text}</span>
    </div>
  );
}
