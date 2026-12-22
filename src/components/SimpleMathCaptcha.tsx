'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface MathChallengeData {
  question: string;
  challengeToken: string;
}

export interface SimpleMathCaptchaProps {
  idPrefix: string;
  initialChallenge?: MathChallengeData | null;
  refreshKey?: number;
  disabled?: boolean;
  onChange: (state: { token: string; answer: string; loading: boolean }) => void;
}

export function SimpleMathCaptcha({
  idPrefix,
  initialChallenge = null,
  refreshKey = 0,
  disabled = false,
  onChange
}: SimpleMathCaptchaProps) {
  const hasInitial = Boolean(
    initialChallenge?.question && initialChallenge?.challengeToken
  );

  const [question, setQuestion] = useState(
    hasInitial ? initialChallenge!.question : ''
  );
  const [token, setToken] = useState(
    hasInitial ? initialChallenge!.challengeToken : ''
  );
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(!hasInitial);
  const [loadError, setLoadError] = useState(false);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const loadChallenge = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    setAnswer('');
    onChangeRef.current({ token: '', answer: '', loading: true });

    let nextQuestion = '';
    let nextToken = '';

    try {
      const res = await fetch('/api/auth/challenge', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.question && data.challengeToken) {
        nextQuestion = String(data.question);
        nextToken = String(data.challengeToken);
        setQuestion(nextQuestion);
        setToken(nextToken);
      } else {
        setLoadError(true);
      }
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
      onChangeRef.current({
        token: nextToken,
        answer: '',
        loading: false
      });
    }
  }, []);

  const mountedWithInitialRef = useRef(hasInitial);

  useEffect(() => {
    if (refreshKey === 0 && mountedWithInitialRef.current) {
      onChangeRef.current({
        token: initialChallenge!.challengeToken,
        answer: '',
        loading: false
      });
      return;
    }
    loadChallenge();
  }, [loadChallenge, refreshKey, initialChallenge]);

  const handleAnswerChange = (val: string) => {
    const cleaned = val.replace(/[^0-9-]/g, '');
    setAnswer(cleaned);
    onChangeRef.current({ token, answer: cleaned, loading: false });
  };

  return (
    <div className="ss-home-field">
      <label htmlFor={`${idPrefix}-captcha`}>
        Quick security check <span className="req">*</span>
      </label>

      <div className="ss-reg-captcha-bar">
        <div className="ss-reg-math-pill" aria-live="polite">
          {loading
            ? 'Loading...'
            : loadError || !question
              ? 'Tap retry →'
              : `What is ${question} ?`}
        </div>

        <input
          id={`${idPrefix}-captcha`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          required
          disabled={disabled || loading || loadError || !question}
          placeholder={loadError ? 'Refresh question' : 'Enter answer'}
          aria-label="Quick security check answer"
          className="ss-home-input ss-reg-math-input"
          value={answer}
          onChange={(e) => handleAnswerChange(e.target.value)}
        />

        <button
          type="button"
          onClick={loadChallenge}
          disabled={loading || disabled}
          className="ss-reg-refresh-btn"
          title="Get a new question"
          aria-label="Refresh security check question"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <polyline points="21 3 21 9 15 9" />
          </svg>
        </button>
      </div>

      {loadError ? (
        <span className="ss-inline-field-err" role="alert">
          Could not load the security question. Tap the refresh button to retry.
        </span>
      ) : null}
    </div>
  );
}
