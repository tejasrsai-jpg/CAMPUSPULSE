import React, { useState } from 'react';
import { CheckCircle2, Radio } from 'lucide-react';
import { useCampus } from '../context/CampusContext';

type AuthMode = 'login' | 'register' | 'reset';

export function AuthView() {
  const { navigate, signIn, registerStudent, sendPasswordReset, isDemoMode } = useCampus();
  const [mode, setMode] = useState<AuthMode>('login');
  const [submitting, setSubmitting] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState(isDemoMode ? 'tejas@example.com' : '');
  const [loginPassword, setLoginPassword] = useState(isDemoMode ? 'student1234' : '');
  const [loginError, setLoginError] = useState('');

  // Register state (strictly assigns student role — never exposes admin option)
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  // Reset state
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const passwordStrength = (() => {
    if (!regPassword) return { level: 0, label: 'Enter password' };
    let score = 0;
    if (regPassword.length >= 8) score++;
    if (/[A-Z]/.test(regPassword) && /[0-9]/.test(regPassword)) score++;
    if (regPassword.length >= 12 || /[^A-Za-z0-9]/.test(regPassword)) score++;
    if (score <= 1) return { level: 1, label: 'Weak' };
    if (score === 2) return { level: 2, label: 'Good' };
    return { level: 3, label: 'Strong' };
  })();

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setSubmitting(true);
    const res = await signIn(loginEmail, loginPassword);
    setSubmitting(false);
    if (!res.ok) {
      setLoginError(res.error || 'Sign in failed.');
      return;
    }
    navigate('dashboard');
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');
    setSubmitting(true);
    const res = await registerStudent(regName, regEmail, regPassword);
    setSubmitting(false);
    if (!res.ok) {
      setRegError(res.error || 'Registration failed.');
      return;
    }
    if (res.message) {
      setRegSuccess(res.message);
      return;
    }
    navigate('dashboard');
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetMessage('');
    setSubmitting(true);
    const res = await sendPasswordReset(resetEmail);
    setSubmitting(false);
    if (!res.ok) {
      setResetError(res.error || 'Could not send recovery email.');
      return;
    }
    setResetMessage(res.message || 'Recovery email dispatched.');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6 lg:p-8 bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      <header className="max-w-md w-full mx-auto flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="w-8 h-8 rounded bg-light-primary flex items-center justify-center text-light-on-primary">
            <Radio className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            CampusPulse
          </span>
        </button>
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface"
        >
          Back to home
        </button>
      </header>

      <main className="max-w-md w-full mx-auto my-8 flex flex-col gap-4">
        {isDemoMode && (
          <div className="bg-warning-container border border-warning/30 rounded-md p-3.5 text-on-warning-container font-body text-body-sm">
            <strong>Demonstration Mode:</strong> Supabase Auth environment variables are not configured. Sign in with demonstration account <code>tejas@example.com</code> or register a temporary session student.
          </div>
        )}

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-6 sm:p-8 shadow-sm">
          {/* Auth Mode Switcher */}
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded bg-light-surface-container dark:bg-dark-surface-container mb-6"
            role="tablist"
            aria-label="Authentication mode"
          >
            {(
              [
                { id: 'login', label: 'Sign In' },
                { id: 'register', label: 'Register' },
                { id: 'reset', label: 'Reset' },
              ] as { id: AuthMode; label: string }[]
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setMode(tab.id);
                    setLoginError('');
                    setRegError('');
                    setResetError('');
                    setResetMessage('');
                  }}
                  className={
                    active
                      ? 'py-2 px-3 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface shadow-sm font-label text-label-md transition-colors duration-state-change'
                      : 'py-2 px-3 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Student Login Form */}
          {mode === 'login' && (
            <section className="flex flex-col gap-5">
              <div>
                <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Student Sign In
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  Access live campus occupancy and submit facility reports.
                </p>
              </div>

              <form className="flex flex-col gap-4" onSubmit={handleLoginSubmit}>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      setLoginError('');
                    }}
                    placeholder="you@university.edu"
                    required
                    className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Password
                    </span>
                    <button
                      type="button"
                      onClick={() => setMode('reset')}
                      className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      setLoginError('');
                    }}
                    required
                    className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>

                {loginError && (
                  <p role="alert" className="font-body text-body-sm text-light-error dark:text-dark-error">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 shadow-sm transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">
                    {submitting ? 'Signing In...' : 'Sign In to CampusPulse'}
                  </span>
                </button>
              </form>
            </section>
          )}

          {/* Student Registration Form */}
          {mode === 'register' && (
            <section className="flex flex-col gap-5">
              <div>
                <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Create Student Account
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  New accounts receive the Student role automatically.
                </p>
              </div>

              <form className="flex flex-col gap-4" onSubmit={handleRegisterSubmit}>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Full Name
                  </span>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Sai Tejas"
                    required
                    className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => {
                      setRegEmail(e.target.value);
                      setRegError('');
                    }}
                    placeholder="student@university.edu"
                    required
                    className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Password
                  </span>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => {
                      setRegPassword(e.target.value);
                      setRegError('');
                    }}
                    placeholder="Minimum 8 characters"
                    required
                    className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                  <div className="flex items-center gap-1.5 mt-1">
                    <span
                      className={`h-1 flex-1 rounded-full ${
                        passwordStrength.level >= 1 ? 'bg-success' : 'bg-light-outline-variant'
                      }`}
                    />
                    <span
                      className={`h-1 flex-1 rounded-full ${
                        passwordStrength.level >= 2 ? 'bg-success' : 'bg-light-outline-variant'
                      }`}
                    />
                    <span
                      className={`h-1 flex-1 rounded-full ${
                        passwordStrength.level >= 3 ? 'bg-success' : 'bg-light-outline-variant'
                      }`}
                    />
                    <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant ml-1">
                      {passwordStrength.label}
                    </span>
                  </div>
                </label>

                {regError && (
                  <p role="alert" className="font-body text-body-sm text-light-error dark:text-dark-error">
                    {regError}
                  </p>
                )}

                {regSuccess && (
                  <div
                    role="status"
                    className="p-3 rounded bg-success-container text-on-success-container font-body text-body-sm flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{regSuccess}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 shadow-sm transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">
                    {submitting ? 'Creating Account...' : 'Create Student Account'}
                  </span>
                </button>
              </form>
            </section>
          )}

          {/* Forgot Password Form */}
          {mode === 'reset' && (
            <section className="flex flex-col gap-5">
              <div>
                <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Reset Password
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  Enter your email and we will send a password recovery link.
                </p>
              </div>

              <form className="flex flex-col gap-4" onSubmit={handleResetSubmit}>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Email Address
                  </span>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={(e) => {
                      setResetEmail(e.target.value);
                      setResetError('');
                      setResetMessage('');
                    }}
                    placeholder="tejas@example.com"
                    required
                    className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>

                {resetError && (
                  <p role="alert" className="font-body text-body-sm text-light-error dark:text-dark-error">
                    {resetError}
                  </p>
                )}

                {resetMessage && (
                  <div
                    role="status"
                    className="p-3 rounded bg-success-container text-on-success-container font-body text-body-sm flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{resetMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 shadow-sm transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">
                    {submitting ? 'Sending...' : 'Send Reset Link'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface text-center"
                >
                  Return to Sign In
                </button>
              </form>
            </section>
          )}
        </div>
      </main>

      <footer className="max-w-md w-full mx-auto text-center pb-2">
        <p className="font-body text-body-sm text-light-outline">
          {isDemoMode
            ? 'Demonstration Mode · Configure Supabase to enable persistent authentication'
            : 'Secured by Supabase Authentication & PostgreSQL Row Level Security'}
        </p>
      </footer>
    </div>
  );
}
