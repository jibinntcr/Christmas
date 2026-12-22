'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { RegistrationFormFields } from '@/components/RegistrationFormFields';
import type { EventSettingsData, UserProfile } from '@/components/ChristmasConnectApp';

export function StandaloneRegisterApp({
  initialUser,
  initialSettings
}: {
  initialUser: UserProfile | null;
  initialSettings: EventSettingsData;
}) {
  const [registeredUser, setRegisteredUser] = useState<UserProfile | null>(
    initialUser
  );
  const [justRegistered, setJustRegistered] = useState(false);

  return (
    <div className="ss-standalone-reg-page">
      {/* Contained Floating Luxury Header */}
      <div className="lux-hdr-outer">
        <div className="lux-hdr-card">
          <div className="lux-hdr-decor-layer" aria-hidden="true">
            <div className="lux-hdr-warm-glow glow-left" />
            <div className="lux-hdr-warm-glow glow-right" />
            <span className="lux-hdr-sparkle sp-a">✦</span>
            <span className="lux-hdr-sparkle sp-b">✧</span>
          </div>

          <header className="lux-hdr-inner">
            <Link
              href="/"
              className="lux-hdr-brand"
              aria-label="Secret Santa 2026 Home"
            >
              <span className="lux-hdr-gift-stage" aria-hidden="true">
                <span className="lux-hdr-gift-sparkle gs-1">✦</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/header/emerald-gift-3d.webp"
                  alt=""
                  className="lux-hdr-emerald-gift"
                />
                <span className="lux-hdr-gift-shadow" />
              </span>

              <span className="lux-hdr-brand-title">
                <span className="lux-hdr-brand-name">Secret Santa</span>{' '}
                <span className="lux-hdr-year-flip" aria-hidden="true">
                  <span className="lux-hdr-year-sizer">2026</span>
                  <span className="lux-hdr-year-face face-2026">
                    <span className="lux-hdr-brand-year">2026</span>
                  </span>
                  <span className="lux-hdr-year-face face-2027">
                    <span className="lux-hdr-brand-year">2027</span>
                  </span>
                </span>
              </span>
            </Link>

            <nav className="lux-hdr-nav" aria-label="Registration navigation">
              <div className="lux-hdr-pill-dock">
                <Link
                  href="/"
                  className="lux-hdr-pill"
                  style={{ textDecoration: 'none' }}
                >
                  Home
                </Link>
                <Link
                  href="/?page=about"
                  className="lux-hdr-pill"
                  style={{ textDecoration: 'none' }}
                >
                  About
                </Link>
                <Link
                  href="/?tab=login"
                  className="lux-hdr-pill"
                  style={{ textDecoration: 'none' }}
                >
                  Member Login
                </Link>
              </div>
            </nav>

            <div className="lux-hdr-mobile-top-action">
              <Link
                href="/?tab=login"
                className="lux-mob-top-pill"
                style={{ textDecoration: 'none' }}
              >
                Member Login
              </Link>
            </div>
          </header>

          <div className="lux-hdr-gold-line" aria-hidden="true" />
        </div>
      </div>

      <main>
        {/* Dedicated Direct Registration Banner */}
        <section className="ss-direct-reg-banner">
          <div className="ss-direct-reg-banner-copy">
            <span className="ss-home-eyebrow">
              OFFICIAL PARTICIPANT INVITATION · SECRET SANTA 2026
            </span>
            <h1>Register for the Festive Gift Exchange</h1>
            <p>
              Different Cities. Wonderful People. One Festive Surprise. Complete
              your 1-minute registration below to join the celebration.
            </p>
          </div>
        </section>

        <div className="ss-home-workspace" style={{ marginTop: 22 }}>
          <section className="ss-home-auth-card">
            {registeredUser ? (
              <div className="ss-reg-success-panel">
                <span className="ss-reg-success-badge">
                  {justRegistered
                    ? '✓ Registration Confirmed'
                    : '✓ Already Signed In'}
                </span>
                <h2>Welcome, {registeredUser.name}!</h2>
                <p>
                  {justRegistered
                    ? 'Your Secret Santa 2026 registration has been saved to the celebration roster. Continue to your personal dashboard to add a photo, explore festive games, or check reveal status.'
                    : 'You are currently signed in to your Secret Santa 2026 account.'}
                </p>

                <div className="ss-reg-success-actions">
                  <button
                    type="button"
                    onClick={() => window.location.assign('/')}
                    className="ss-home-submit-btn"
                  >
                    Open My Participant Dashboard →
                  </button>
                </div>
              </div>
            ) : (
              <>
                <RegistrationFormFields
                  budgetNote={initialSettings.budgetNote}
                  registrationOpen={initialSettings.registrationOpen}
                  onRegistered={(u) => {
                    setRegisteredUser(u);
                    setJustRegistered(true);
                    setTimeout(() => {
                      window.location.assign('/');
                    }, 900);
                  }}
                  onSwitchToLogin={() => window.location.assign('/?tab=login')}
                />

                <div className="ss-reg-already-row">
                  <span>Already registered for Secret Santa 2026?</span>
                  <Link href="/?tab=login">Sign in with Member Login →</Link>
                </div>
              </>
            )}
          </section>

          <aside className="ss-home-journey-card">
            <div className="ss-home-journey-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/about/step-2-discover.jpg"
                alt="Burgundy wax-sealed envelope beside a ribbon-wrapped festive gift"
              />
              <span className="ss-home-journey-badge">
                Confidential 1-to-1 Draw
              </span>
            </div>
            <div className="ss-home-journey-body">
              <h3>What Happens After You Register?</h3>
              <p className="ss-home-journey-lead">
                Simple, thoughtful, and completely confidential across cities.
              </p>

              <div className="ss-home-journey-steps">
                <div className="ss-home-j-step">
                  <span className="ss-home-j-num">01</span>
                  <div>
                    <strong>Instant Dashboard Access</strong>
                    <p>
                      Sign in anytime to upload an optional photo or refine your
                      gift hints and delivery details.
                    </p>
                  </div>
                </div>
                <div className="ss-home-j-step">
                  <span className="ss-home-j-num">02</span>
                  <div>
                    <strong>Unwrap Your Secret Friend</strong>
                    <p>
                      Once the organizer locks the roster, enjoy an optional
                      10-second game or skip straight to your reveal.
                    </p>
                  </div>
                </div>
                <div className="ss-home-j-step">
                  <span className="ss-home-j-num">03</span>
                  <div>
                    <strong>Strict Privacy Guarantee</strong>
                    <p>
                      Your delivery address is shown exclusively to your
                      assigned Secret Santa—never publicly.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="lux-ftr-outer">
        <div className="lux-ftr-card">
          <div className="lux-ftr-gold-top" aria-hidden="true" />
          <div className="lux-ftr-bottom">
            <span>
              © 2026–2027 Secret Santa Celebration · Different Cities. Wonderful
              People. One Festive Surprise.
            </span>
            <Link
              href="/?page=about"
              className="lux-ftr-top-btn"
              style={{ textDecoration: 'none' }}
            >
              About the Tradition →
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
