'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type { UserProfile } from '@/components/ChristmasConnectApp';

export interface RegistrationFormFieldsProps {
  budgetNote: string;
  registrationOpen: boolean;
  onRegistered: (user: UserProfile) => void;
  onSwitchToLogin?: () => void;
}

export function RegistrationFormFields({
  budgetNote,
  registrationOpen,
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

  // Server-signed human math challenge
  const [challengeQuestion, setChallengeQuestion] = useState<string>('');
  const [challengeToken, setChallengeToken] = useState<string>('');
  const [challengeAnswer, setChallengeAnswer] = useState<string>('');
  const [challengeLoading, setChallengeLoading] = useState<boolean>(true);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadChallenge = useCallback(async () => {
    setChallengeLoading(true);
    try {
      const res = await fetch('/api/auth/challenge', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.question && data.challengeToken) {
        setChallengeQuestion(data.question);
        setChallengeToken(data.challengeToken);
        setChallengeAnswer('');
      }
    } catch {
      // ignore transient offline
    } finally {
      setChallengeLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChallenge();
  }, [loadChallenge]);

  const passwordsEntered =
    password.length > 0 && confirmPassword.length > 0;
  const passwordsMatch =
    passwordsEntered && password === confirmPassword;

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

    if (!challengeToken || !challengeAnswer.trim()) {
      setError('Please solve the Human Verification addition question.');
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
          challengeToken,
          challengeAnswer: challengeAnswer.trim(),
          website
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration could not be completed.');
        // Always load a fresh single-use math challenge after a failed attempt
        loadChallenge();
      } else if (data.user) {
        onRegistered(data.user as UserProfile);
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
      loadChallenge();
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
    <form onSubmit={handleSubmit} className="form-stack" noValidate={false}>
      <div className="ss-home-form-head">
        <span className="ss-home-kicker">GET STARTED</span>
        <h2>Join Secret Santa 2026</h2>
        <p>
          Minimal 1-minute signup — add your photograph and extra profile hints
          anytime after signing in.
        </p>
      </div>

      {error ? (
        <div className="alert-error" role="alert">
          {error}
        </div>
      ) : null}

      {/* Hidden Honeypot Trap for Automated Bots */}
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
        <label htmlFor="reg-website-hp">Leave this field blank</label>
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

      {/* Double Password Confirmation Row */}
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

      {/* Human Verification (Number Addition Challenge) */}
      <div className="ss-reg-captcha-card">
        <div className="ss-reg-captcha-top">
          <div>
            <span className="ss-reg-captcha-title">
              HUMAN VERIFICATION <span className="req">*</span>
            </span>
            <span className="ss-reg-captcha-sub">
              Solve this quick sum to confirm you are human
            </span>
          </div>
          <button
            type="button"
            onClick={loadChallenge}
            disabled={challengeLoading || busy}
            className="ss-reg-refresh-btn"
            aria-label="Generate new verification numbers"
          >
            ↻ New Numbers
          </button>
        </div>

        <div className="ss-reg-captcha-row">
          <div className="ss-reg-math-pill" aria-live="polite">
            {challengeLoading || !challengeQuestion
              ? 'Loading...'
              : `What is ${challengeQuestion} = ?`}
          </div>
          <input
            id="reg-captcha-answer"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            required
            aria-label="Enter the sum of the two numbers"
            placeholder="Enter sum"
            className="ss-home-input ss-reg-math-input"
            value={challengeAnswer}
            onChange={(e) =>
              setChallengeAnswer(e.target.value.replace(/[^0-9-]/g, ''))
            }
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={busy || challengeLoading}
        className="ss-home-submit-btn"
      >
        {busy ? 'Creating Your Account...' : 'Complete Registration'}
      </button>
    </form>
  );
}
