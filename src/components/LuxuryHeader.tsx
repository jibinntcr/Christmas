'use client';

import React from 'react';
import Link from 'next/link';

export interface LuxuryHeaderUser {
  name: string;
  photoUrl: string;
  hasRevealedFriend?: boolean;
}

export interface LuxuryHeaderProps {
  user: LuxuryHeaderUser | null;
  view: 'overview' | 'games' | 'profile' | 'about';
  publicPage: 'home' | 'about';
  authTab: 'register' | 'login';
  onBrandClick: () => void;
  // Public navigation actions
  onNavigateHome: () => void;
  onNavigateAbout: () => void;
  onNavigateLogin: () => void;
  onNavigateJoin: () => void;
  // Logged-in navigation actions
  onNavigateDashboard: () => void;
  onNavigateGames: () => void;
  onNavigateProfile: () => void;
  onTriggerSurprise?: () => void;
  onLogout: () => void;
  getInitials: (name: string) => string;
  getFirstName: (name: string) => string;
}

function HomeIcon3D() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 10.6L12 3.6L20.5 10.6V19.4C20.5 20.1 19.9 20.7 19.2 20.7H14.6V14.8H9.4V20.7H4.8C4.1 20.7 3.5 20.1 3.5 19.4V10.6Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StoryIcon3D() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.2L14.2 9.2L20.2 11.4L14.2 13.6L12 19.6L9.8 13.6L3.8 11.4L9.8 9.2L12 3.2Z"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <circle cx="18.5" cy="5.5" r="1.3" fill="currentColor" />
    </svg>
  );
}

function GamesIcon3D() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.85" />
      <circle cx="12" cy="12" r="2.3" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M12 3.5V9.7M12 14.3V20.5M3.5 12H9.7M14.3 12H20.5"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LoginIcon3D() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8.2" r="3.8" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M4.8 19.8C5.6 16.4 8.5 14.3 12 14.3C15.5 14.3 18.4 16.4 19.2 19.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LuxuryHeader({
  user,
  view,
  publicPage,
  authTab,
  onBrandClick,
  onNavigateHome,
  onNavigateAbout,
  onNavigateLogin,
  onNavigateJoin,
  onNavigateDashboard,
  onNavigateGames,
  onNavigateProfile,
  onTriggerSurprise,
  onLogout,
  getInitials,
  getFirstName
}: LuxuryHeaderProps) {
  const isHomeActive = !user && publicPage === 'home' && authTab === 'register';
  const isAboutActive = user ? view === 'about' : publicPage === 'about';
  const isLoginActive = !user && publicPage === 'home' && authTab === 'login';

  return (
    <>
      <div className="lux-hdr-outer">
        <div className="lux-hdr-card">
          {/* Subtle Contained Corner Glow & Sparkles */}
          <div className="lux-hdr-decor-layer" aria-hidden="true">
            <div className="lux-hdr-warm-glow glow-left" />
            <div className="lux-hdr-warm-glow glow-right" />
            <span className="lux-hdr-sparkle sp-a">✦</span>
            <span className="lux-hdr-sparkle sp-b">✧</span>
          </div>

          <header className="lux-hdr-inner">
            {/* LEFT: Brand Identity — Secret Santa 2026 ⇄ 2027 Animated 3D Flip */}
            <Link
              href="/"
              className="lux-hdr-brand"
              aria-label="Secret Santa 2026 Home"
              onClick={onBrandClick}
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
                <span
                  className="lux-hdr-year-flip"
                  aria-label="2026 transitioning into 2027"
                >
                  <span className="lux-hdr-year-sizer" aria-hidden="true">
                    2026
                  </span>
                  <span className="lux-hdr-year-face face-2026">
                    <span className="lux-hdr-brand-year">2026</span>
                  </span>
                  <span
                    className="lux-hdr-year-face face-2027"
                    aria-hidden="true"
                  >
                    <span className="lux-hdr-brand-year">2027</span>
                  </span>
                  <span className="lux-hdr-year-burst" aria-hidden="true">
                    ✦
                  </span>
                </span>
              </span>
            </Link>

            {/* RIGHT: Desktop Contained Navigation Dock & Primary Action */}
            <nav className="lux-hdr-nav" aria-label="Primary navigation">
              {user ? (
                <>
                  <div className="lux-hdr-pill-dock">
                    <button
                      type="button"
                      onClick={onNavigateDashboard}
                      className={`lux-hdr-pill ${
                        view === 'overview' ? 'is-active' : ''
                      }`}
                    >
                      Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={onNavigateGames}
                      className={`lux-hdr-pill ${
                        view === 'games' ? 'is-active' : ''
                      }`}
                    >
                      Festive Games
                    </button>
                    <button
                      type="button"
                      onClick={onNavigateProfile}
                      className={`lux-hdr-pill ${
                        view === 'profile' ? 'is-active' : ''
                      }`}
                    >
                      My Profile
                    </button>
                    <button
                      type="button"
                      onClick={onNavigateAbout}
                      className={`lux-hdr-pill ${
                        isAboutActive ? 'is-active' : ''
                      }`}
                    >
                      About
                    </button>
                  </div>

                  <div className="lux-hdr-account-group">
                    <span className="lux-hdr-user-pill">
                      {user.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.photoUrl}
                          alt={user.name}
                          className="lux-hdr-avatar"
                        />
                      ) : (
                        <span className="lux-hdr-avatar">
                          {getInitials(user.name)}
                        </span>
                      )}
                      <span>{getFirstName(user.name)}</span>
                    </span>

                    <button
                      type="button"
                      onClick={onLogout}
                      className="lux-hdr-signout"
                    >
                      Sign out
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="lux-hdr-pill-dock">
                    <button
                      type="button"
                      onClick={onNavigateHome}
                      className={`lux-hdr-pill ${
                        isHomeActive ? 'is-active' : ''
                      }`}
                    >
                      Home
                    </button>
                    <button
                      type="button"
                      onClick={onNavigateAbout}
                      className={`lux-hdr-pill ${
                        isAboutActive ? 'is-active' : ''
                      }`}
                    >
                      About
                    </button>
                    <button
                      type="button"
                      onClick={onNavigateLogin}
                      className={`lux-hdr-pill ${
                        isLoginActive ? 'is-active' : ''
                      }`}
                    >
                      Member Login
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onNavigateJoin}
                    className="lux-hdr-cta"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/header/gold-gift-3d.webp"
                      alt=""
                      aria-hidden="true"
                      className="lux-hdr-cta-icon"
                    />
                    <span>Join the Celebration</span>
                  </button>
                </>
              )}
            </nav>

            {/* MOBILE TOP-RIGHT QUICK 3D ACTION PILL */}
            <div className="lux-hdr-mobile-top-action">
              {user ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="lux-mob-top-pill is-signout"
                >
                  Sign out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNavigateJoin}
                  className="lux-mob-top-pill"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/header/gold-gift-3d.webp"
                    alt=""
                    aria-hidden="true"
                    className="lux-mob-top-pill-icon"
                  />
                  <span>Join</span>
                </button>
              )}
            </div>
          </header>

          {/* Fine Metallic Gold Bottom Accent */}
          <div className="lux-hdr-gold-line" aria-hidden="true" />
        </div>
      </div>

      {/* ====================================================================
          MOBILE 3D BOTTOM NAVIGATION DOCK (INSTAGRAM / FACEBOOK STYLE)
         ==================================================================== */}
      <nav
        className="lux-mob-3d-dock"
        aria-label="Mobile quick navigation"
      >
        {user ? (
          <div className="lux-mob-3d-track cols-5">
            <button
              type="button"
              onClick={onNavigateDashboard}
              className={`lux-mob-3d-tab ${
                view === 'overview' ? 'is-active' : ''
              }`}
            >
              <span className="lux-mob-3d-cap">
                <HomeIcon3D />
              </span>
              <span className="lux-mob-3d-label">Home</span>
            </button>

            <button
              type="button"
              onClick={onNavigateGames}
              className={`lux-mob-3d-tab ${
                view === 'games' ? 'is-active' : ''
              }`}
            >
              <span className="lux-mob-3d-cap">
                <GamesIcon3D />
              </span>
              <span className="lux-mob-3d-label">Games</span>
            </button>

            <button
              type="button"
              onClick={onTriggerSurprise || onNavigateGames}
              className="lux-mob-3d-tab is-center-jewel"
              aria-label="Unwrap or view Secret Santa friend"
            >
              <span className="lux-mob-3d-jewel-cap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/header/gold-gift-3d.webp"
                  alt=""
                  aria-hidden="true"
                />
              </span>
              <span className="lux-mob-3d-label">
                {user.hasRevealedFriend ? 'My Friend' : 'Surprise'}
              </span>
            </button>

            <button
              type="button"
              onClick={onNavigateAbout}
              className={`lux-mob-3d-tab ${isAboutActive ? 'is-active' : ''}`}
            >
              <span className="lux-mob-3d-cap">
                <StoryIcon3D />
              </span>
              <span className="lux-mob-3d-label">About</span>
            </button>

            <button
              type="button"
              onClick={onNavigateProfile}
              className={`lux-mob-3d-tab ${
                view === 'profile' ? 'is-active' : ''
              }`}
            >
              <span className="lux-mob-3d-cap is-avatar-cap">
                {user.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.photoUrl}
                    alt={user.name}
                    className="lux-mob-tab-avatar"
                  />
                ) : (
                  <span className="lux-mob-tab-initials">
                    {getInitials(user.name)}
                  </span>
                )}
              </span>
              <span className="lux-mob-3d-label">Profile</span>
            </button>
          </div>
        ) : (
          <div className="lux-mob-3d-track cols-4">
            <button
              type="button"
              onClick={onNavigateHome}
              className={`lux-mob-3d-tab ${isHomeActive ? 'is-active' : ''}`}
            >
              <span className="lux-mob-3d-cap">
                <HomeIcon3D />
              </span>
              <span className="lux-mob-3d-label">Home</span>
            </button>

            <button
              type="button"
              onClick={onNavigateAbout}
              className={`lux-mob-3d-tab ${isAboutActive ? 'is-active' : ''}`}
            >
              <span className="lux-mob-3d-cap">
                <StoryIcon3D />
              </span>
              <span className="lux-mob-3d-label">About</span>
            </button>

            <button
              type="button"
              onClick={onNavigateJoin}
              className="lux-mob-3d-tab is-center-jewel"
            >
              <span className="lux-mob-3d-jewel-cap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/header/gold-gift-3d.webp"
                  alt=""
                  aria-hidden="true"
                />
              </span>
              <span className="lux-mob-3d-label">Join</span>
            </button>

            <button
              type="button"
              onClick={onNavigateLogin}
              className={`lux-mob-3d-tab ${isLoginActive ? 'is-active' : ''}`}
            >
              <span className="lux-mob-3d-cap">
                <LoginIcon3D />
              </span>
              <span className="lux-mob-3d-label">Login</span>
            </button>
          </div>
        )}
      </nav>
    </>
  );
}
