'use client';

import React, { useCallback, useEffect, useState } from 'react';

export interface SimpleMathCaptchaProps {
  idPrefix: string;
  refreshKey?: number;
  disabled?: boolean;
  onChange: (state: { token: string; answer: string; loading: boolean }) => void;
}

export function SimpleMathCaptcha({
  idPrefix,
  refreshKey = 0,
  disabled = false,
  onChange
}: SimpleMathCaptchaProps) {
  const [question, setQuestion] = useState('');
  const [token, setToken] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);

  const loadChallenge = useCallback(async () => {
    setLoading(true);
    setAnswer('');
    onChange({ token: '', answer: '', loading: true });
    try {
      const res = await fetch('/api/auth/challenge', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.question && data.challengeToken) {
        setQuestion(data.question);
        setToken(data.challengeToken);
        onChange({ token: data.challengeToken, answer: '', loading: false });
        return;
      }
    } catch {
      // ignore transient error
    }
    setLoading(false);
    onChange({ token: '', answer: '', loading: false });
  }, [onChange]);

  useEffect(() => {
    loadChallenge();
  }, [loadChallenge, refreshKey]);

  const handleAnswerChange = (val: string) => {
    const cleaned = val.replace(/[^0-9-]/g, '');
    setAnswer(cleaned);
    onChange({ token, answer: cleaned, loading });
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
            disabled={disabled || loading}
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
