'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatedYearBadge } from '@/components/AnimatedYearBadge';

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
  onNavigateHome: () => void;
  onNavigateAbout: () => void;
  onNavigateLogin: () => void;
  onNavigateJoin: () => void;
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
        d="M3.8 10.4L12 3.8L20.2 10.4V19.2C20.2 19.9 19.6 20.5 18.9 20.5H14.5V14.8H9.5V20.5H5.1C4.4 20.5 3.8 19.9 3.8 19.2V10.4Z"
        stroke="currentColor"
        strokeWidth="1.85"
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
        d="M4.5 5.5C4.5 4.7 5.2 4 6 4H11.2C12.1 4 12.8 4.7 12.8 5.5V19.5C12.2 18.9 11.4 18.6 10.5 18.6H6C5.2 18.6 4.5 17.9 4.5 17.1V5.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 5.5C19.5 4.7 18.8 4 18 4H12.8V19.5C13.4 18.9 14.2 18.6 15.1 18.6H18C18.8 18.6 19.5 17.9 19.5 17.1V5.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GamesIcon3D() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.85" />
      <circle cx="12" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M12 3.8V9.8M12 14.2V20.2M3.8 12H9.8M14.2 12H20.2"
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
      <circle cx="12" cy="8.2" r="3.6" stroke="currentColor" strokeWidth="1.85" />
      <path
        d="M5 19.6C5.8 16.4 8.6 14.4 12 14.4C15.4 14.4 18.2 16.4 19 19.6"
        stroke="currentColor"
        strokeWidth="1.85"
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
          <header className="lux-hdr-inner">
            {/* LEFT: Clean Brand Identity — Secret Santa 2026 */}
            <Link
              href="/"
              className="lux-hdr-brand"
              aria-label="Secret Santa 2026 Home"
              onClick={(e) => {
                e.preventDefault();
                onBrandClick();
              }}
            >
              <span className="lux-hdr-gift-stage" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/header/emerald-gift-3d.webp"
                  alt=""
                  className="lux-hdr-emerald-gift"
                />
                <span className="lux-hdr-gift-shadow" />
              </span>

              <span className="lux-hdr-brand-title">
                <span className="lux-hdr-brand-name">Secret Santa</span>
                <AnimatedYearBadge />
              </span>
            </Link>

            {/* RIGHT: Desktop Navigation */}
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
                      aria-current={isHomeActive ? 'page' : undefined}
                      className={`lux-hdr-pill ${
                        isHomeActive ? 'is-active' : ''
                      }`}
                    >
                      Home
                    </button>
                    <button
                      type="button"
                      onClick={onNavigateAbout}
                      aria-current={isAboutActive ? 'page' : undefined}
                      className={`lux-hdr-pill ${
                        isAboutActive ? 'is-active' : ''
                      }`}
                    >
                      About
                    </button>
                    <button
                      type="button"
                      onClick={onNavigateLogin}
                      aria-current={isLoginActive ? 'page' : undefined}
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

            {/* MOBILE TOP-RIGHT QUICK ACTION */}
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
                  <span>Register</span>
                </button>
              )}
            </div>
          </header>

          <div className="lux-hdr-gold-line" aria-hidden="true" />
        </div>
      </div>

      {/* ====================================================================
          MOBILE 3D BOTTOM NAVIGATION DOCK (INSTAGRAM / FACEBOOK STYLE)
         ==================================================================== */}
      <nav className="lux-mob-3d-dock" aria-label="Mobile navigation">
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
                {user.hasRevealedFriend ? 'Friend' : 'Reveal'}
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
              <span className="lux-mob-3d-label">Register</span>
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
