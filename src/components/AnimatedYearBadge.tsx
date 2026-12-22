'use client';

import React from 'react';

export function AnimatedYearBadge() {
  return (
    <span
      className="lux-year-badge"
      aria-label="2026 transitioning to 2027"
      title="Celebrating 2026 into 2027"
    >
      {/* Sweeping metallic gold light sheen */}
      <span className="lux-year-sheen" aria-hidden="true" />

      {/* Steady bold prefix '202' + Odometer rolling '6' -> '7' */}
      <span className="lux-year-digits" aria-hidden="true">
        <span className="lux-year-prefix">202</span>
        <span className="lux-year-drum-viewport">
          <span className="lux-year-drum-sizer">6</span>
          <span className="lux-year-drum-digit digit-6">6</span>
          <span className="lux-year-drum-digit digit-7">7</span>
        </span>
      </span>

      {/* Celebratory sparkling star */}
      <span className="lux-year-star" aria-hidden="true">
        ✦
      </span>
    </span>
  );
}
