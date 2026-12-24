import React, { useEffect, useState } from 'react';
import { AppShell, LiquidBackground } from './components/GlassUI';
import { WelcomePage } from './pages/OnboardingWelcome';
import { ForgotPasswordPage, LoginPage, SignUpPage } from './pages/AuthPages';
import { HomePage } from './pages/HomePage';
import { ScanPage } from './pages/ScanPages';
import { RecordsPage } from './pages/RecordsPages';
import { BreedsPage, DietPlanPage, GroomingPage, VaccinationsPage } from './pages/CarePages';
import { ProfilePage } from './pages/ProfilePage';
import { dogzyApi } from './api/dogzyApi';

const SESSION_KEY = 'dogzy_web_session';

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(() => loadSession() || { email: '', fullName: '', petName: '', petAge: '', petBreed: '', petImageURL: '' });
  const [flow, setFlow] = useState(() => (loadSession()?.email ? 'app' : 'welcome'));
  const [page, setPage] = useState('home');

  useEffect(() => {
    if (session.email) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [session]);

  useEffect(() => {
    if (flow !== 'app' || !session.email || session.petName) return;
    dogzyApi
      .getProfile(session.email)
      .then((res) => {
        if (res.status && res.data) {
          setSession((prev) => ({
            ...prev,
            fullName: res.data.full_name || '',
            petName: res.data.pet_name || '',
            petAge: String(res.data.pet_age ?? ''),
            petBreed: res.data.pet_breed || '',
            petImageURL: res.data.profile_image || '',
          }));
        }
      })
      .catch(() => {});
  }, [flow, session.email]);

  function handleLogin(email) {
    setSession({ email, fullName: '', petName: '', petAge: '', petBreed: '', petImageURL: '' });
    setPage('home');
    setFlow('app');
  }

  function handleLogout() {
    localStorage.removeItem(SESSION_KEY);
    setSession({ email: '', fullName: '', petName: '', petAge: '', petBreed: '', petImageURL: '' });
    setPage('home');
    setFlow('welcome');
  }

  const activeTab = ['diet', 'vaccines', 'breeds'].includes(page) ? 'home' : page;

  return (
    <>
      <LiquidBackground />

      {flow === 'welcome' && (
        <WelcomePage
          onGetStarted={() => setFlow('login')}
          onSignUp={() => setFlow('signup')}
        />
      )}
      {flow === 'login' && (
        <LoginPage
          onLoginSuccess={handleLogin}
          onGoSignUp={() => setFlow('signup')}
          onGoForgot={() => setFlow('forgot')}
          onGoHome={() => setFlow('welcome')}
        />
      )}
      {flow === 'signup' && (
        <SignUpPage
          onBack={() => setFlow('login')}
          onRegistered={handleLogin}
          onGoHome={() => setFlow('welcome')}
        />
      )}
      {flow === 'forgot' && (
        <ForgotPasswordPage
          onBack={() => setFlow('login')}
          onGoHome={() => setFlow('welcome')}
          onGoSignUp={() => setFlow('signup')}
        />
      )}

      {flow === 'app' && (
        <AppShell activeTab={activeTab} onNavigate={(next) => setPage(next)}>
          {page === 'home' && <HomePage session={session} onNavigate={setPage} />}
          {page === 'scan' && <ScanPage session={session} showBack={false} onSaved={() => setPage('records')} />}
          {page === 'records' && <RecordsPage session={session} showBack={false} />}
          {page === 'care' && <GroomingPage showBack={false} />}
          {page === 'diet' && <DietPlanPage session={session} onBack={() => setPage('home')} />}
          {page === 'vaccines' && <VaccinationsPage session={session} onBack={() => setPage('home')} />}
          {page === 'breeds' && <BreedsPage onBack={() => setPage('home')} />}
          {page === 'profile' && (
            <ProfilePage
              session={session}
              onUpdateSession={(patch) => setSession((prev) => ({ ...prev, ...patch }))}
              onLogout={handleLogout}
            />
          )}
        </AppShell>
      )}
    </>
  );
}
