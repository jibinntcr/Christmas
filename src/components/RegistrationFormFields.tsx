'use client';

import React, { useCallback, useRef, useState } from 'react';
import type { UserProfile } from '@/components/ChristmasConnectApp';
import {
  SimpleMathCaptcha,
  type MathChallengeData
} from '@/components/SimpleMathCaptcha';

export interface RegistrationFormFieldsProps {
  budgetNote: string;
  registrationOpen: boolean;
  initialChallenge?: MathChallengeData | null;
  onRegistered: (user: UserProfile) => void;
  onSwitchToLogin?: () => void;
}

export function RegistrationFormFields({
  budgetNote,
  registrationOpen,
  initialChallenge = null,
  onRegistered,
  onSwitchToLogin
}: RegistrationFormFieldsProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [wishlist, setWishlist] = useState('');
  const [website, setWebsite] = useState('');

  const [captchaState, setCaptchaState] = useState({
    token: initialChallenge?.challengeToken || '',
    answer: '',
    loading: !initialChallenge
  });
  const [captchaRefreshKey, setCaptchaRefreshKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const submittingRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  const handleCaptchaChange = useCallback(
    (next: { token: string; answer: string; loading: boolean }) => {
      setCaptchaState(next);
    },
    []
  );

  const passwordTooShort =
    passwordTouched && password.length > 0 && password.length < 8;
  const passwordsEntered = password.length > 0 && confirmPassword.length > 0;
  const passwordsMatch = passwordsEntered && password === confirmPassword;
  const showMismatch =
    (confirmTouched || confirmPassword.length >= password.length) &&
    passwordsEntered &&
    !passwordsMatch;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || busy) return;
    setError(null);
    setPasswordTouched(true);
    setConfirmTouched(true);

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please check both password fields.');
      return;
    }

    if (!captchaState.token || !captchaState.answer.trim()) {
      setError('Please complete the quick security check.');
      return;
    }

    submittingRef.current = true;
    setBusy(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          confirmPassword,
          deliveryAddress,
          wishlist,
          challengeToken: captchaState.token,
          challengeAnswer: captchaState.answer.trim(),
          website
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration could not be completed.');
        setCaptchaRefreshKey((k) => k + 1);
      } else if (data.user) {
        onRegistered(data.user as UserProfile);
      }
    } catch {
      setError(
        'Network connection interrupted. Your details are still here—please try again.'
      );
      setCaptchaRefreshKey((k) => k + 1);
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  };

  if (!registrationOpen) {
    return (
      <div className="ss-reg-closed-box">
        <strong>Registration is Currently Closed</strong>
        <p>
          New registrations are paused right now. If you already registered, you
          can sign in under Member Login.
        </p>
        {onSwitchToLogin ? (
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="adm-exec-btn-emerald"
          >
            Go to Member Login
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="ss-clean-form" noValidate={false}>
      <div className="ss-home-form-head">
        <h2>Join the Celebration</h2>
        <p>
          Create your Secret Santa 2026 account. You can add a photo, phone
          number, and extra gift hints anytime after signing in.
        </p>
      </div>

      {error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : null}

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '-9999px',
          width: '1px',
          height: '1px',
          overflow: 'hidden'
        }}
      >
        <label htmlFor="reg-website-hp">Website</label>
        <input
          id="reg-website-hp"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="ss-home-field">
        <label htmlFor="reg-name">
          Full name <span className="req">*</span>
        </label>
        <input
          id="reg-name"
          className="ss-home-input"
          type="text"
          required
          minLength={2}
          maxLength={120}
          autoComplete="name"
          placeholder="Dr. / Prof. Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="ss-home-field">
        <label htmlFor="reg-email">
          Official email address <span className="req">*</span>
        </label>
        <input
          id="reg-email"
          className="ss-home-input"
          type="email"
          inputMode="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder="name@organization.org"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="form-two-col">
        <div className="ss-home-field">
          <label htmlFor="reg-pass">
            Password <span className="req">*</span>
          </label>
          <div className="ss-pass-input-wrap">
            <input
              id="reg-pass"
              className="ss-home-input ss-has-pass-toggle"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              aria-invalid={passwordTooShort ? 'true' : undefined}
              aria-describedby={passwordTooShort ? 'reg-pass-hint' : undefined}
              placeholder="At least 8 characters"
              value={password}
              onBlur={() => setPasswordTouched(true)}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="ss-pass-toggle-btn"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {passwordTooShort ? (
            <span id="reg-pass-hint" className="ss-inline-field-err">
              Use at least 8 characters ({password.length}/8).
            </span>
          ) : null}
        </div>

        <div className="ss-home-field">
          <div className="ss-reg-label-row">
            <label htmlFor="reg-confirm-pass">
              Confirm password <span className="req">*</span>
            </label>
            {passwordsMatch ? (
              <span className="ss-reg-match-pill ok">Matched</span>
            ) : null}
          </div>
          <div className="ss-pass-input-wrap">
            <input
              id="reg-confirm-pass"
              className="ss-home-input ss-has-pass-toggle"
              type={showConfirmPassword ? 'text' : 'password'}
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              aria-invalid={showMismatch ? 'true' : undefined}
              aria-describedby={
                showMismatch ? 'reg-confirm-mismatch' : undefined
              }
              placeholder="Re-enter password"
              value={confirmPassword}
              onBlur={() => setConfirmTouched(true)}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              aria-pressed={showConfirmPassword}
              aria-label={
                showConfirmPassword
                  ? 'Hide confirm password'
                  : 'Show confirm password'
              }
              className="ss-pass-toggle-btn"
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {showMismatch ? (
            <span id="reg-confirm-mismatch" className="ss-inline-field-err">
              Passwords do not match yet.
            </span>
          ) : null}
        </div>
      </div>

      <div className="ss-home-field">
        <label htmlFor="reg-address">
          Delivery address (for gift) <span className="req">*</span>
        </label>
        <textarea
          id="reg-address"
          className="ss-home-input"
          rows={2}
          required
          minLength={5}
          maxLength={600}
          autoComplete="street-address"
          aria-describedby="reg-address-privacy"
          placeholder="Street address, building, city, state, and PIN code"
          value={deliveryAddress}
          onChange={(e) => setDeliveryAddress(e.target.value)}
        />
        <span id="reg-address-privacy" className="ss-privacy-note">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>
            Required only for gift delivery. Shared privately with your one
            assigned Secret Santa after matching (and the organiser for
            coordination)—never displayed publicly.
          </span>
        </span>
      </div>

      <div className="ss-home-field">
        <label htmlFor="reg-wishlist">
          Wishlist &amp; preferences <span className="opt-tag">(optional)</span>
        </label>
        <textarea
          id="reg-wishlist"
          className="ss-home-input"
          rows={2}
          maxLength={800}
          placeholder="Books, coffee, desk plants, favorite colors, shirt size..."
          value={wishlist}
          onChange={(e) => setWishlist(e.target.value)}
        />
        {budgetNote ? <span className="field-note">{budgetNote}</span> : null}
      </div>

      <SimpleMathCaptcha
        idPrefix="reg"
        initialChallenge={initialChallenge}
        refreshKey={captchaRefreshKey}
        disabled={busy}
        onChange={handleCaptchaChange}
      />

      <button
        type="submit"
        disabled={busy || captchaState.loading}
        className="ss-home-submit-btn"
      >
        {busy ? 'Creating Account...' : 'Complete Registration'}
      </button>
    </form>
  );
}
