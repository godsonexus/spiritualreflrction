import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  registerWithEmail,
  reloadCurrentUser,
  resendVerificationEmail,
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
} from '../firebase';

import { AppLanguage } from '../types/calender';
import { getUiText } from '../data/i18nUi';

type AuthMode = 'signin' | 'signup' | 'reset';

interface AuthWindowProps {
  language?: AppLanguage;
  firebaseUser: User | null;
  onAuthComplete: (user: User, opts?: { isNewAccount?: boolean; verificationSent?: boolean }) => void;
  onUserRefreshed: (user: User | null) => void;
  onSignOut: () => Promise<void>;
  onClose: () => void;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.09c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export const AuthWindow: React.FC<AuthWindowProps> = ({
  language = 'en',
  firebaseUser,
  onAuthComplete,
  onUserRefreshed,
  onSignOut,
  onClose,
}) => {
  const ui = getUiText(language);
  const [mode, setMode] = useState<AuthMode>('signin');
  const [displayName, setDisplayName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [busyAction, setBusyAction] = useState<'google' | 'email' | 'reset' | 'verify' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [infoMsg, setInfoMsg] = useState<string>('');

  const clearFeedback = () => {
    setErrorMsg('');
    setInfoMsg('');
  };

  const handleModeSwitch = (nextMode: AuthMode) => {
    setMode(nextMode);
    clearFeedback();
  };

  const handleGoogleContinue = async () => {
    clearFeedback();
    setBusyAction('google');
    try {
      const result = await signInWithGoogle();
      if (result.user) {
        onAuthComplete(result.user);
      } else if (result.errorMessage && !result.cancelled) {
        setErrorMsg(result.errorMessage);
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (mode === 'reset') {
      setBusyAction('reset');
      try {
        const res = await sendPasswordReset(trimmedEmail);
        if (res.ok) {
          setInfoMsg(`Password reset instructions have been sent to ${trimmedEmail}. Check your inbox or spam folder.`);
        } else {
          setErrorMsg(res.errorMessage || 'Unable to send password reset email.');
        }
      } finally {
        setBusyAction(null);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match. Please re-enter them carefully.');
        return;
      }
      setBusyAction('email');
      try {
        const res = await registerWithEmail(trimmedEmail, password, displayName);
        if (res.user) {
          onAuthComplete(res.user, {
            isNewAccount: true,
            verificationSent: res.verificationSent,
          });
          setInfoMsg(
            res.verificationSent
              ? `Account created! A verification link was sent to ${trimmedEmail}. Please verify your inbox to unlock full cloud synchronization.`
              : 'Account created! Please verify your email address in your inbox to unlock cloud synchronization.',
          );
          setPassword('');
          setConfirmPassword('');
        } else {
          setErrorMsg(res.errorMessage || 'Unable to create account.');
        }
      } finally {
        setBusyAction(null);
      }
      return;
    }

    // Sign In mode
    setBusyAction('email');
    try {
      const res = await signInWithEmail(trimmedEmail, password);
      if (res.user) {
        onAuthComplete(res.user);
        setPassword('');
      } else {
        setErrorMsg(res.errorMessage || 'Unable to sign in.');
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleResendVerification = async () => {
    clearFeedback();
    setBusyAction('verify');
    try {
      const res = await resendVerificationEmail();
      if (res.ok) {
        setInfoMsg(`Verification email sent to ${firebaseUser?.email}. Check your inbox and click the link.`);
      } else {
        setErrorMsg(res.errorMessage || 'Could not send verification email.');
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleRefreshVerification = async () => {
    clearFeedback();
    setBusyAction('verify');
    try {
      const refreshed = await reloadCurrentUser();
      onUserRefreshed(refreshed);
      if (refreshed?.emailVerified) {
        setInfoMsg('Email verified! Cloud synchronization is now active.');
      } else {
        setErrorMsg('Your email is not verified yet. Please open the verification link in your inbox, then tap Refresh.');
      }
    } finally {
      setBusyAction(null);
    }
  };

  const providerLabel =
    firebaseUser?.providerData?.[0]?.providerId === 'google.com'
      ? 'Google Account'
      : 'Email & Password';

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch min-h-full">
      {/* Left Column: Serene Editorial Sanctuary Panel */}
      <aside className="md:col-span-5 rounded-2xl border border-slate-900/10 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.03] p-6 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="w-11 h-11 rounded-xl border border-amber-300/35 bg-amber-300/10 flex items-center justify-center accent-text">
            <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M16 4v24M9 12h14" strokeLinecap="round" />
              <circle cx="16" cy="12" r="9.5" strokeOpacity="0.35" />
            </svg>
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] accent-text">
              {ui.auth.eyebrow}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-wide text-slate-900 dark:text-amber-50 text-balance leading-tight">
              {ui.auth.heading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {ui.auth.subtitle}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-900/10 dark:border-white/10 space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 accent-text font-semibold" aria-hidden="true">01.</span>
              <span>{ui.auth.point1}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 accent-text font-semibold" aria-hidden="true">02.</span>
              <span>{ui.auth.point2}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 accent-text font-semibold" aria-hidden="true">03.</span>
              <span>{ui.auth.point3}</span>
            </div>
          </div>
        </div>

        <blockquote className="pt-4 border-t border-slate-900/10 dark:border-white/10 space-y-1">
          <p className="font-scripture italic text-sm text-slate-700 dark:text-amber-100/90 leading-relaxed">
            {ui.auth.quote}
          </p>
          <footer className="text-[11px] text-slate-500 dark:text-slate-400">
            {ui.auth.quoteSource}
          </footer>
        </blockquote>
      </aside>

      {/* Right Column: Authentication Controls */}
      <div className="md:col-span-7 flex flex-col justify-center space-y-5 px-1 sm:px-2">
        {firebaseUser ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-900/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.03] p-5 space-y-4">
              <div className="flex items-center gap-3.5">
                {firebaseUser.photoURL ? (
                  <img
                    src={firebaseUser.photoURL}
                    alt={firebaseUser.displayName || 'Account avatar'}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full border border-amber-300/40 object-cover shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full border border-amber-300/40 bg-amber-300/15 flex items-center justify-center font-display text-lg font-semibold accent-text shrink-0">
                    {(firebaseUser.displayName || firebaseUser.email || 'P').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-amber-50 truncate">
                    {firebaseUser.displayName || 'Faithful Pilgrim'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {firebaseUser.email}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                    <span>{providerLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
                      {firebaseUser.emailVerified ? (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                          {ui.auth.verified}
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                          {ui.auth.pendingVerification}
                        </>
                      )}
                    </span>
                  </p>
                </div>
              </div>

              {!firebaseUser.emailVerified && (
                <div className="rounded-xl theme-accent-surface p-4 space-y-3 text-xs text-slate-700 dark:text-slate-100">
                  <p className="leading-relaxed">
                    Please click the verification link sent to <strong>{firebaseUser.email}</strong> so your cloud backups, bookmarks, and article comments can sync securely.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyAction === 'verify'}
                      onClick={handleRefreshVerification}
                      className="btn-theme-solid h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${busyAction === 'verify' ? 'animate-spin' : ''}`} />
                      {ui.auth.refreshVerified}
                    </button>
                    <button
                      type="button"
                      disabled={busyAction === 'verify'}
                      onClick={handleResendVerification}
                      className="btn-theme-glass h-9 px-3.5 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                    >
                      {ui.auth.resendVerification}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
            {infoMsg && (
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="btn-theme-solid h-11 px-5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                {ui.auth.continueToCalendar} <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="btn-theme-glass h-11 px-4 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 hover:border-rose-400/55 cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" /> {ui.auth.signOut}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Mode Switcher */}
            <div
              role="tablist"
              aria-label="Account mode"
              className="grid grid-cols-3 gap-1 p-1 rounded-xl border border-slate-900/10 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04]"
            >
              {[
                { id: 'signin' as AuthMode, label: ui.auth.signInTab },
                { id: 'signup' as AuthMode, label: ui.auth.signUpTab },
                { id: 'reset' as AuthMode, label: ui.auth.resetTab },
              ].map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleModeSwitch(tab.id)}
                    className={`h-9 px-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap truncate ${
                      active
                        ? 'btn-theme-active'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Primary Google Option */}
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleGoogleContinue}
              className="btn-theme-glass w-full h-11 px-4 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {busyAction === 'google' ? (
                <Loader2 className="w-4 h-4 animate-spin accent-text" />
              ) : (
                <GoogleMark />
              )}
              <span>{ui.auth.continueGoogle}</span>
            </button>

            {/* Hairline Divider */}
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-900/10 dark:bg-white/10" />
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                {ui.auth.orEmail}
              </span>
              <div className="h-px flex-1 bg-slate-900/10 dark:bg-white/10" />
            </div>

            {/* Email & Password Form */}
            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <div className="space-y-1">
                  <label
                    htmlFor="auth-display-name"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {ui.auth.fullName}
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-display-name"
                      type="text"
                      maxLength={80}
                      autoComplete="name"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Mary Clare"
                      className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-900/15 dark:border-white/15 bg-white/85 dark:bg-slate-950/80 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300/50"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {ui.auth.emailAddress}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-900/15 dark:border-white/15 bg-white/85 dark:bg-slate-950/80 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300/50"
                  />
                </div>
              </div>

              {mode !== 'reset' && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      {ui.auth.password}
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => handleModeSwitch('reset')}
                        className="text-[11px] font-medium accent-text hover:underline cursor-pointer"
                      >
                        {ui.auth.forgotPassword}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                      className="w-full h-10 pl-10 pr-10 rounded-xl border border-slate-900/15 dark:border-white/15 bg-white/85 dark:bg-slate-950/80 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300/50"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'signup' && (
                <div className="space-y-1">
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {ui.auth.confirmPassword}
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat your password"
                      className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-900/15 dark:border-white/15 bg-white/85 dark:bg-slate-950/80 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-300/50"
                    />
                  </div>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {infoMsg && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{infoMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={busyAction !== null}
                className="btn-theme-solid w-full h-11 px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {(busyAction === 'email' || busyAction === 'reset') && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                <span>
                  {mode === 'signin'
                    ? ui.auth.signInEmail
                    : mode === 'signup'
                      ? ui.auth.createAccountEmail
                      : ui.auth.sendResetLink}
                </span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
