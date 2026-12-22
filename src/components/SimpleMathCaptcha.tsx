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

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const loadChallenge = useCallback(async () => {
    setLoading(true);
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
      }
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
      onChangeRef.current({
        token: nextToken,
        answer: '',
        loading: false
      });
    }
  }, []);

  // Sync initial SSR challenge to parent on first mount, or fetch if none supplied / refreshKey increments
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
    <div className="ss-reg-captcha-card">
      <div className="ss-reg-captcha-inline">
        <label htmlFor={`${idPrefix}-captcha`} className="ss-reg-captcha-label">
          CAPTCHA <span className="req">*</span>
        </label>

        <div className="ss-reg-captcha-controls">
          <div className="ss-reg-math-pill" aria-live="polite">
            {loading || !question ? '...' : `${question} =`}
          </div>

          <input
            id={`${idPrefix}-captcha`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            required
            disabled={disabled || loading || !question}
            placeholder="Answer"
            aria-label="Captcha math answer"
            className="ss-home-input ss-reg-math-input"
            value={answer}
            onChange={(e) => handleAnswerChange(e.target.value)}
          />

          <button
            type="button"
            onClick={loadChallenge}
            disabled={loading || disabled}
            className="ss-reg-refresh-btn"
            title="New captcha"
            aria-label="Refresh captcha"
          >
            ↻
          </button>
        </div>
      </div>
    </div>
  );
}
