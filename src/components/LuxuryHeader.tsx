'use client';

import React from 'react';
import Link from 'next/link';

export interface LuxuryHeaderUser {
  name: string;
  photoUrl: string;
}

export interface LuxuryHeaderProps {
  user: LuxuryHeaderUser | null;
  view: 'overview' | 'games' | 'profile' | 'about';
  publicPage: 'home' | 'about';
  authTab: 'register' | 'login';
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onCloseMobileMenu: () => void;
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
  onLogout: () => void;
  getInitials: (name: string) => string;
  getFirstName: (name: string) => string;
}

function MetallicStar({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="luxGoldStar" x1="2" y1="2" x2="22" y2="22">
          <stop offset="0%" stopColor="#FFF5D6" />
          <stop offset="45%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9A721C" />
        </linearGradient>
      </defs>
      <path
        d="M12 1.8L14.6 9.4L22.2 12L14.6 14.6L12 22.2L9.4 14.6L1.8 12L9.4 9.4L12 1.8Z"
        fill="url(#luxGoldStar)"
      />
    </svg>
  );
}

export function LuxuryHeader({
  user,
  view,
  publicPage,
  authTab,
  mobileMenuOpen,
  onToggleMobileMenu,
  onCloseMobileMenu,
  onBrandClick,
  onNavigateHome,
  onNavigateAbout,
  onNavigateLogin,
  onNavigateJoin,
  onNavigateDashboard,
  onNavigateGames,
  onNavigateProfile,
  onLogout,
  getInitials,
  getFirstName
}: LuxuryHeaderProps) {
  const isHomeActive = !user && publicPage === 'home' && authTab !== 'login';
  const isAboutActive = user ? view === 'about' : publicPage === 'about';
  const isLoginActive = !user && publicPage === 'home' && authTab === 'login';

  return (
    <div className="lux-hdr-shell">
      {/* Subtle Outer-Edge Festive 3D Ornaments, Ribbons, Metallic Stars & Sparkles */}
      <div className="lux-hdr-decor-layer" aria-hidden="true">
        <div className="lux-hdr-warm-glow glow-left" />
        <div className="lux-hdr-warm-glow glow-right" />

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/header/edge-ornament-left.webp"
          alt=""
          className="lux-hdr-edge-art edge-left"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/header/edge-ornament-right.webp"
          alt=""
          className="lux-hdr-edge-art edge-right"
        />

        <MetallicStar className="lux-hdr-star st-1" />
        <MetallicStar className="lux-hdr-star st-2" />
        <span className="lux-hdr-sparkle sp-a">✦</span>
        <span className="lux-hdr-sparkle sp-b">✧</span>
      </div>

      <header className="lux-hdr-inner">
        {/* LEFT: Exclusive Brand Identity — Secret Santa 2026 */}
        <Link
          href="/"
          className="lux-hdr-brand"
          aria-label="Secret Santa 2026 Home"
          onClick={onBrandClick}
        >
          <span className="lux-hdr-gift-stage" aria-hidden="true">
            <span className="lux-hdr-gift-sparkle gs-1">✦</span>
            <span className="lux-hdr-gift-sparkle gs-2">✧</span>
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
            <span className="lux-hdr-brand-year" data-year="2026">
              2026
            </span>
          </span>
        </Link>

        {/* RIGHT: Desktop Navigation Menu */}
        <nav className="lux-hdr-nav" aria-label="Primary navigation">
          {user ? (
            <>
              <button
                type="button"
                onClick={onNavigateDashboard}
                className={`lux-hdr-link ${view === 'overview' ? 'is-active' : ''}`}
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={onNavigateGames}
                className={`lux-hdr-link ${view === 'games' ? 'is-active' : ''}`}
              >
                Festive Games
              </button>
              <button
                type="button"
                onClick={onNavigateProfile}
                className={`lux-hdr-link ${view === 'profile' ? 'is-active' : ''}`}
              >
                My Profile
              </button>
              <button
                type="button"
                onClick={onNavigateAbout}
                className={`lux-hdr-link ${isAboutActive ? 'is-active' : ''}`}
              >
                About
              </button>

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
              <button
                type="button"
                onClick={onNavigateHome}
                className={`lux-hdr-link ${isHomeActive ? 'is-active' : ''}`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={onNavigateAbout}
                className={`lux-hdr-link ${isAboutActive ? 'is-active' : ''}`}
              >
                About
              </button>
              <button
                type="button"
                onClick={onNavigateLogin}
                className={`lux-hdr-link ${isLoginActive ? 'is-active' : ''}`}
              >
                Member Login
              </button>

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

        {/* MOBILE CONTROLS: Gold-Accented Hamburger Toggle */}
        <div className="lux-hdr-mobile-controls">
          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="lux-mobile-panel"
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            onClick={onToggleMobileMenu}
            className={`lux-hdr-hamburger ${mobileMenuOpen ? 'is-open' : ''}`}
          >
            <span className="lux-hdr-bars" aria-hidden="true">
              <span className="bar b1" />
              <span className="bar b2" />
              <span className="bar b3" />
            </span>
          </button>
        </div>
      </header>

      {/* Thin Metallic Gold Bottom Border Line */}
      <div className="lux-hdr-gold-line" aria-hidden="true" />

      {/* MOBILE FESTIVE NAVIGATION PANEL */}
      {mobileMenuOpen ? (
        <nav
          id="lux-mobile-panel"
          className="lux-hdr-mobile-panel"
          aria-label="Mobile navigation"
        >
          <div className="lux-hdr-mobile-inner">
            {user ? (
              <>
                <div className="lux-hdr-mobile-user">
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
                  <span>{user.name}</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onNavigateDashboard();
                    onCloseMobileMenu();
                  }}
                  className={`lux-hdr-mobile-link ${
                    view === 'overview' ? 'is-active' : ''
                  }`}
                >
                  <span>Dashboard</span>
                  <span aria-hidden="true">✦</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateGames();
                    onCloseMobileMenu();
                  }}
                  className={`lux-hdr-mobile-link ${
                    view === 'games' ? 'is-active' : ''
                  }`}
                >
                  <span>Festive Games</span>
                  <span aria-hidden="true">✦</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateProfile();
                    onCloseMobileMenu();
                  }}
                  className={`lux-hdr-mobile-link ${
                    view === 'profile' ? 'is-active' : ''
                  }`}
                >
                  <span>My Profile</span>
                  <span aria-hidden="true">✦</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateAbout();
                    onCloseMobileMenu();
                  }}
                  className={`lux-hdr-mobile-link ${
                    isAboutActive ? 'is-active' : ''
                  }`}
                >
                  <span>About</span>
                  <span aria-hidden="true">✦</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onCloseMobileMenu();
                    onLogout();
                  }}
                  className="lux-hdr-mobile-signout"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateHome();
                    onCloseMobileMenu();
                  }}
                  className={`lux-hdr-mobile-link ${
                    isHomeActive ? 'is-active' : ''
                  }`}
                >
                  <span>Home</span>
                  <span aria-hidden="true">✦</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateAbout();
                    onCloseMobileMenu();
                  }}
                  className={`lux-hdr-mobile-link ${
                    isAboutActive ? 'is-active' : ''
                  }`}
                >
                  <span>About</span>
                  <span aria-hidden="true">✦</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateLogin();
                    onCloseMobileMenu();
                  }}
                  className={`lux-hdr-mobile-link ${
                    isLoginActive ? 'is-active' : ''
                  }`}
                >
                  <span>Member Login</span>
                  <span aria-hidden="true">✦</span>
                </button>

                <div className="lux-hdr-mobile-cta-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateJoin();
                      onCloseMobileMenu();
                    }}
                    className="lux-hdr-cta lux-hdr-cta-full"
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
                </div>
              </>
            )}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
