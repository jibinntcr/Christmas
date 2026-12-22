'use client';

import React, { useCallback, useState } from 'react';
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
  const [showPasswords, setShowPasswords] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [wishlist, setWishlist] = useState('');
  // Anti-bot honeypot
  const [website, setWebsite] = useState('');

  const [captchaState, setCaptchaState] = useState({
    token: initialChallenge?.challengeToken || '',
    answer: '',
    loading: !initialChallenge
  });
  const [captchaRefreshKey, setCaptchaRefreshKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCaptchaChange = useCallback(
    (next: { token: string; answer: string; loading: boolean }) => {
      setCaptchaState(next);
    },
    []
  );

  const passwordsEntered = password.length > 0 && confirmPassword.length > 0;
  const passwordsMatch = passwordsEntered && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError(
        'Passwords do not match. Please re-check Password and Confirm Password.'
      );
      return;
    }

    if (!captchaState.token || !captchaState.answer.trim()) {
      setError('Please enter the captcha answer.');
      return;
    }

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
      setError('Network error. Please check your connection and try again.');
      setCaptchaRefreshKey((k) => k + 1);
    } finally {
      setBusy(false);
    }
  };

  if (!registrationOpen) {
    return (
      <div className="ss-reg-closed-box">
        <strong>Registration is Currently Closed</strong>
        <p>
          The organizer has paused new registrations for Secret Santa 2026. If
          you already have an account, please sign in with Member Login.
        </p>
        {onSwitchToLogin ? (
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="adm-exec-btn-emerald"
          >
            Go to Member Login →
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="form-stack">
      <div className="ss-home-form-head">
        <span className="ss-home-kicker">GET STARTED</span>
        <h2>Join Secret Santa 2026</h2>
        <p>
          Minimal 1-minute signup — add your photograph, phone number, and extra
          gift hints anytime after signing in.
        </p>
      </div>

      {error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : null}

      {/* Hidden Honeypot Trap */}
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
          NAME <span className="req">*</span>
        </label>
        <input
          id="reg-name"
          className="ss-home-input"
          type="text"
          required
          minLength={2}
          maxLength={120}
          autoComplete="name"
          placeholder="Your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="ss-home-field">
        <label htmlFor="reg-email">
          OFFICIAL MAIL ID <span className="req">*</span>
        </label>
        <input
          id="reg-email"
          className="ss-home-input"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder="your.name@example.org"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="form-two-col">
        <div className="ss-home-field">
          <div className="ss-reg-label-row">
            <label htmlFor="reg-pass">
              PASSWORD <span className="req">*</span>
            </label>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              className="ss-reg-peek-btn"
            >
              {showPasswords ? 'Hide' : 'Show'}
            </button>
          </div>
          <input
            id="reg-pass"
            className="ss-home-input"
            type={showPasswords ? 'text' : 'password'}
            required
            minLength={6}
            maxLength={128}
            autoComplete="new-password"
            placeholder="Min 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="ss-home-field">
          <div className="ss-reg-label-row">
            <label htmlFor="reg-confirm-pass">
              CONFIRM PASSWORD <span className="req">*</span>
            </label>
            {passwordsEntered ? (
              <span
                className={`ss-reg-match-pill ${
                  passwordsMatch ? 'ok' : 'err'
                }`}
              >
                {passwordsMatch ? '✓ Matched' : '✕ Mismatch'}
              </span>
            ) : null}
          </div>
          <input
            id="reg-confirm-pass"
            className="ss-home-input"
            type={showPasswords ? 'text' : 'password'}
            required
            minLength={6}
            maxLength={128}
            autoComplete="new-password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
      </div>

      <div className="ss-home-field">
        <label htmlFor="reg-address">
          DELIVERY Address (For GIFT) <span className="req">*</span>
        </label>
        <textarea
          id="reg-address"
          className="ss-home-input"
          rows={2}
          required
          minLength={5}
          maxLength={600}
          placeholder="Complete postal address with city, state & PIN code"
          value={deliveryAddress}
          onChange={(e) => setDeliveryAddress(e.target.value)}
        />
      </div>

      <div className="ss-home-field">
        <label htmlFor="reg-wishlist">
          Wishlist within budget (optional — favorite colors, authors, shirt
          size, etc.)
          <span className="field-note">{budgetNote}</span>
        </label>
        <textarea
          id="reg-wishlist"
          className="ss-home-input"
          rows={2}
          maxLength={800}
          placeholder="Optional gift ideas, favorite colors, authors, shirt size..."
          value={wishlist}
          onChange={(e) => setWishlist(e.target.value)}
        />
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
        {busy ? 'Creating Your Account...' : 'Complete Registration'}
      </button>
    </form>
  );
}
