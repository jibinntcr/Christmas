'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FestiveActivities } from '@/components/FestiveActivities';
import { HumorousLoadingModal } from '@/components/HumorousLoadingModal';
import {
  CinematicRevealOverlay,
  type RevealedFriendDetails
} from '@/components/CinematicRevealOverlay';
import { GreetingCardStudio } from '@/components/GreetingCardStudio';
import { AboutSection } from '@/components/AboutSection';
import { LuxuryHeader } from '@/components/LuxuryHeader';
import { LuxuryFooter } from '@/components/LuxuryFooter';
import { playFestiveSound } from '@/lib/festiveAudio';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  deliveryAddress: string;
  wishlist: string;
  photoUrl: string;
  department: string;
  city: string;
  state: string;
  phone: string;
  hobbies: string;
  favoriteColorsOrSizes: string;
  bio: string;
  role: 'participant' | 'admin';
  hasRevealedFriend: boolean;
}

export interface EventSettingsData {
  welcomeTitle: string;
  welcomeMessage: string;
  budgetNote: string;
  registrationOpen: boolean;
  drawGenerated: boolean;
  drawGeneratedAt: string | null;
}

const SNOWFLAKES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 95}%`,
  duration: `${16 + (i % 5) * 3}s`,
  delay: `${(i * 1.6) % 12}s`,
  size: i % 3 === 0 ? '14px' : '11px'
}));

function getInitials(name: string): string {
  return (
    name
      .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s*/i, '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || '🎁'
  );
}

function getFirstName(name: string): string {
  return (
    name
      .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s*/i, '')
      .trim()
      .split(/\s+/)[0] || name
  );
}

function calcProfileCompletion(u: UserProfile): number {
  let score = 40; // Name + Email + Delivery Address
  if (u.wishlist.trim()) score += 20;
  if (u.photoUrl.trim()) score += 20;
  if (u.city.trim() || u.state.trim() || u.hobbies.trim() || u.favoriteColorsOrSizes.trim()) {
    score += 20;
  }
  return Math.min(100, score);
}

async function resizePhotoToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxDim = 240;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas error.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function SecretSantaGiftLogo() {
  return (
    <div className="gift-logo" aria-hidden="true">
      <span className="logo-spark s1">✦</span>
      <span className="logo-spark s2">✶</span>
      <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect
          x="5"
          y="14"
          width="22"
          height="14"
          rx="2.5"
          fill="url(#boxRed)"
          stroke="#FCE5A2"
          strokeWidth="1"
        />
        <rect x="13.8" y="14" width="4.4" height="14" fill="#F4C95D" />
        <rect
          x="5"
          y="19.2"
          width="22"
          height="3.2"
          fill="#F4C95D"
          opacity="0.9"
        />
        <g className="lid-group">
          <path
            d="M16 10.5C13.5 6.8 9.2 6.8 9.5 9.6C9.8 11.4 13.4 11.2 16 10.5Z"
            fill="#F6D069"
            stroke="#FFF4CC"
            strokeWidth="0.8"
          />
          <path
            d="M16 10.5C18.5 6.8 22.8 6.8 22.5 9.6C22.2 11.4 18.6 11.2 16 10.5Z"
            fill="#F6D069"
            stroke="#FFF4CC"
            strokeWidth="0.8"
          />
          <circle cx="16" cy="10.2" r="1.7" fill="#FFE8A3" />
          <rect
            x="3.5"
            y="10.5"
            width="25"
            height="4.2"
            rx="1.6"
            fill="url(#lidRed)"
            stroke="#FCE5A2"
            strokeWidth="1"
          />
          <rect x="13.8" y="10.5" width="4.4" height="4.2" fill="#FFE083" />
        </g>
        <defs>
          <linearGradient
            id="boxRed"
            x1="5"
            y1="14"
            x2="27"
            y2="28"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#E34C58" />
            <stop offset="1" stopColor="#A6222E" />
          </linearGradient>
          <linearGradient
            id="lidRed"
            x1="3.5"
            y1="10.5"
            x2="28.5"
            y2="14.7"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#EE5C67" />
            <stop offset="1" stopColor="#B82937" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function InvitationSideCard() {
  return (
    <aside className="ss-home-journey-card">
      <div className="ss-home-journey-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/about/step-2-discover.jpg"
          alt="Burgundy wax-sealed envelope beside a ribbon-wrapped festive gift"
          loading="lazy"
        />
        <span className="ss-home-journey-badge">Confidential Gift Exchange</span>
      </div>
      <div className="ss-home-journey-body">
        <h3>One Secret Friend. One Thoughtful Surprise.</h3>
        <p className="ss-home-journey-lead">
          Different cities, wonderful people, and one warm festive gift exchange.
        </p>

        <div className="ss-home-journey-steps">
          <div className="ss-home-j-step">
            <span className="ss-home-j-num">01</span>
            <div>
              <strong>Across India</strong>
              <p>
                Connect with a colleague from another city and brighten their
                season with a thoughtful surprise.
              </p>
            </div>
          </div>
          <div className="ss-home-j-step">
            <span className="ss-home-j-num">02</span>
            <div>
              <strong>Private &amp; Reliable</strong>
              <p>
                Your delivery address and gift hints are visible exclusively to
                your assigned Secret Santa.
              </p>
            </div>
          </div>
          <div className="ss-home-j-step">
            <span className="ss-home-j-num">03</span>
            <div>
              <strong>1-Minute Minimal Signup</strong>
              <p>
                Share your essentials first—upload a photo and extra preferences
                anytime in My Profile.
              </p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function ChristmasConnectApp({
  initialUser,
  initialSettings
}: {
  initialUser: UserProfile | null;
  initialSettings: EventSettingsData;
}) {
  const [user, setUser] = useState<UserProfile | null>(initialUser);
  const [settings, setSettings] = useState<EventSettingsData>(initialSettings);

  // Sound is strictly MUTED BY DEFAULT
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) setReducedMotion(true);
  }, []);

  // Logged-in views: 'overview' | 'games' | 'profile' | 'about'
  const [view, setView] = useState<'overview' | 'games' | 'profile' | 'about'>(
    'overview'
  );
  // Logged-out views: 'home' | 'about'
  const [publicPage, setPublicPage] = useState<'home' | 'about'>('home');
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [homeResetKey, setHomeResetKey] = useState(0);

  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    deliveryAddress: '',
    wishlist: ''
  });

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: ''
  });

  // Profile Form
  const [profileForm, setProfileForm] = useState({
    name: initialUser?.name || '',
    deliveryAddress: initialUser?.deliveryAddress || '',
    wishlist: initialUser?.wishlist || '',
    photoUrl: initialUser?.photoUrl || '',
    department: initialUser?.department || '',
    city: initialUser?.city || '',
    state: initialUser?.state || '',
    phone: initialUser?.phone || '',
    hobbies: initialUser?.hobbies || '',
    favoriteColorsOrSizes: initialUser?.favoriteColorsOrSizes || '',
    bio: initialUser?.bio || ''
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  // Modals: Humorous Loading, Cinematic Reveal & Greeting Card Studio
  const [humorousLoading, setHumorousLoading] = useState(false);
  const [revealedFriend, setRevealedFriend] =
    useState<RevealedFriendDetails | null>(null);
  const [revealOverlayOpen, setRevealOverlayOpen] = useState(false);
  const [revealInstantMode, setRevealInstantMode] = useState(false);
  const [greetingStudioOpen, setGreetingStudioOpen] = useState(false);

  // Toast
  const [toastText, setToastText] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastText(null), 3200);
  }, []);

  const syncProfileForm = useCallback((u: UserProfile) => {
    setProfileForm({
      name: u.name || '',
      deliveryAddress: u.deliveryAddress || '',
      wishlist: u.wishlist || '',
      photoUrl: u.photoUrl || '',
      department: u.department || '',
      city: u.city || '',
      state: u.state || '',
      phone: u.phone || '',
      hobbies: u.hobbies || '',
      favoriteColorsOrSizes: u.favoriteColorsOrSizes || '',
      bio: u.bio || ''
    });
  }, []);

  // Load persisted revealed friend automatically on login
  useEffect(() => {
    if (!user?.hasRevealedFriend) return;
    fetch('/api/reveal')
      .then((r) => r.json())
      .then((d) => {
        if (d?.revealed && d?.friend) {
          setRevealedFriend(d.friend);
        }
      })
      .catch(() => {});
  }, [user?.hasRevealedFriend]);

  /* ---------------- AUTH HANDLERS ---------------- */
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regForm)
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Registration failed.');
      } else {
        setUser(data.user);
        syncProfileForm(data.user);
        setView('overview');
        playFestiveSound('bell', soundEnabled);
        notify(`Welcome, ${getFirstName(data.user.name)}!`);
      }
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid Mail ID or password.');
      } else {
        const meRes = await fetch('/api/me');
        const meJson = await meRes.json();
        if (meJson.settings) setSettings(meJson.settings);
        setUser(data.user);
        syncProfileForm(data.user);
        setView('overview');
        playFestiveSound('bell', soundEnabled);
        notify(`Welcome back, ${getFirstName(data.user.name)}!`);
      }
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setRevealedFriend(null);
    setRevealOverlayOpen(false);
    setGreetingStudioOpen(false);
    setView('overview');
    setPublicPage('home');
    notify('Signed out safely.');
  };

  /* ---------------- PROFILE HANDLERS ---------------- */
  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizePhotoToDataUrl(file);
      setProfileForm((prev) => ({ ...prev, photoUrl: dataUrl }));
      setProfileErr(null);
    } catch (err) {
      setProfileErr(
        err instanceof Error ? err.message : 'Could not process image.'
      );
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileErr(null);
    setProfileMsg(null);
    try {
      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm)
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileErr(data.error || 'Failed to save profile.');
      } else {
        setUser(data.user);
        setProfileMsg('Profile saved! Your details are up to date.');
        notify('Profile updated!');
      }
    } catch {
      setProfileErr('Network error saving profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  /* ---------------- REVEAL HANDLERS ---------------- */
  const handleLaunchHumorousAndCinematicReveal = useCallback(async () => {
    setHumorousLoading(true);
    const minTransitionMs = reducedMotion ? 450 : 2200;
    const startTs = Date.now();

    try {
      const res = await fetch('/api/reveal', { method: 'POST' });
      const data = await res.json();
      const elapsed = Date.now() - startTs;
      const waitMore = Math.max(0, minTransitionMs - elapsed);

      setTimeout(() => {
        setHumorousLoading(false);
        if (!res.ok || !data.friend) {
          notify(
            data.error ||
              'The Secret Santa draw has not been opened by the organizer yet.'
          );
          return;
        }
        setRevealedFriend(data.friend);
        setUser((prev) => (prev ? { ...prev, hasRevealedFriend: true } : prev));
        setRevealInstantMode(false);
        setRevealOverlayOpen(true);
      }, waitMore);
    } catch {
      setHumorousLoading(false);
      notify('Network connection interrupted. Please try again.');
    }
  }, [notify, reducedMotion]);

  const handleViewFriendInstantly = useCallback(async () => {
    if (revealedFriend) {
      setRevealInstantMode(true);
      setRevealOverlayOpen(true);
      return;
    }
    try {
      const res = await fetch('/api/reveal');
      const data = await res.json();
      if (res.ok && data.friend) {
        setRevealedFriend(data.friend);
        setRevealInstantMode(true);
        setRevealOverlayOpen(true);
      } else {
        handleLaunchHumorousAndCinematicReveal();
      }
    } catch {
      notify('Could not load your friend card right now.');
    }
  }, [revealedFriend, handleLaunchHumorousAndCinematicReveal, notify]);

  const handleCopyText = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        notify(`${label} copied!`);
      } catch {
        notify(text);
      }
    },
    [notify]
  );

  const handleCopyApprovedDetails = useCallback(
    async (f: RevealedFriendDetails) => {
      const summary = [
        `Secret Santa 2026 Friend: ${f.name}`,
        f.city || f.state
          ? `Location: ${[f.city, f.state].filter(Boolean).join(', ')}`
          : '',
        `Mail ID: ${f.email}`,
        `Delivery Address: ${f.deliveryAddress}`,
        f.phone ? `Courier Contact: ${f.phone}` : '',
        f.wishlist ? `Gift Preferences: ${f.wishlist}` : ''
      ]
        .filter(Boolean)
        .join('\n');
      handleCopyText(summary, 'Approved contact & delivery details');
    },
    [handleCopyText]
  );

  const completionPct = user ? calcProfileCompletion(user) : 0;

  return (
    <>
      {!reducedMotion ? (
        <div className="ambient-snow-layer" aria-hidden="true">
          {SNOWFLAKES.map((flake) => (
            <span
              key={flake.id}
              className="ambient-flake"
              style={{
                left: flake.left,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                fontSize: flake.size
              }}
            >
              ❄
            </span>
          ))}
        </div>
      ) : null}

      {/* LUXURY 3D FESTIVE NAVIGATION HEADER & MOBILE 3D DOCK */}
      <LuxuryHeader
        user={
          user
            ? {
                name: user.name,
                photoUrl: user.photoUrl,
                hasRevealedFriend: user.hasRevealedFriend
              }
            : null
        }
        view={view}
        publicPage={publicPage}
        authTab={authTab}
        onBrandClick={() => {
          setView('overview');
          setPublicPage('home');
          setAuthTab('register');
          setMobileMenuOpen(false);
          setRevealOverlayOpen(false);
          setGreetingStudioOpen(false);
          setHomeResetKey((k) => k + 1);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateHome={() => {
          setPublicPage('home');
          setAuthTab('register');
          setAuthError(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateAbout={() => {
          if (user) setView('about');
          else setPublicPage('about');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateLogin={() => {
          setPublicPage('home');
          setAuthTab('login');
          setLoginForm({ email: '', password: '' });
          setAuthError(null);
          setTimeout(() => {
            document
              .getElementById('celebration-auth-card')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 40);
        }}
        onNavigateJoin={() => {
          setPublicPage('home');
          setAuthTab('register');
          setAuthError(null);
          setTimeout(() => {
            document
              .getElementById('celebration-auth-card')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 40);
        }}
        onNavigateDashboard={() => {
          setView('overview');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateGames={() => {
          setHomeResetKey((k) => k + 1);
          setView('games');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateProfile={() => {
          setView('profile');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onTriggerSurprise={() => {
          if (user?.hasRevealedFriend) {
            handleViewFriendInstantly();
          } else {
            handleLaunchHumorousAndCinematicReveal();
          }
        }}
        onLogout={handleLogout}
        getInitials={getInitials}
        getFirstName={getFirstName}
      />

      <main>
        {/* ================================================================
            PUBLIC VIEW: ABOUT PAGE (WHEN LOGGED OUT)
           ================================================================ */}
        {!user && publicPage === 'about' ? (
          <AboutSection
            reducedMotion={reducedMotion}
            onJoinCelebration={() => {
              setPublicPage('home');
              setAuthTab('register');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToHome={() => {
              setPublicPage('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : null}

        {/* ================================================================
            PUBLIC VIEW: HOME / REGISTRATION / MEMBER LOGIN
           ================================================================ */}
        {!user && publicPage === 'home' ? (
          <div className="ss-home-wrapper">
            {/* 1. LUXURY EDITORIAL HOME HERO (MATCHING ABOUT PAGE) */}
            <section className="ss-home-hero">
              <div className="ss-home-hero-glow" aria-hidden="true" />
              <span className="ss-home-sparkle sp-1" aria-hidden="true">
                ✦
              </span>
              <span className="ss-home-sparkle sp-2" aria-hidden="true">
                ✧
              </span>

              <div className="ss-home-hero-grid">
                <div className="ss-home-hero-copy">
                  <div className="ss-home-eyebrow-row">
                    <span className="ss-home-gold-rule" aria-hidden="true" />
                    <span className="ss-home-eyebrow">
                      FESTIVE GIFT EXCHANGE · ACROSS INDIA
                    </span>
                  </div>

                  <h1>Secret Santa 2026</h1>
                  <p className="ss-home-subtitle">
                    Different Cities. Wonderful People. One Festive Surprise.
                  </p>
                  <p className="ss-home-desc">
                    Celebrate friendship, spread happiness and discover your
                    Secret Santa friend. Register in under a minute, enjoy an
                    optional festive activity and unwrap a confidential
                    one-to-one gift match.
                  </p>

                  <div className="ss-home-hero-actions">
                    <button
                      type="button"
                      className="ss-home-btn-gold"
                      onClick={() => {
                        setAuthTab('register');
                        setAuthError(null);
                        document
                          .getElementById('celebration-auth-card')
                          ?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                          });
                        setTimeout(() => {
                          document.getElementById('reg-name')?.focus();
                        }, 320);
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/header/gold-gift-3d.webp"
                        alt=""
                        aria-hidden="true"
                        className="ss-home-btn-icon"
                      />
                      <span>Join the Celebration</span>
                    </button>

                    <button
                      type="button"
                      className="ss-home-btn-glass"
                      onClick={() => {
                        setPublicPage('about');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      Explore Our Story →
                    </button>
                  </div>

                  <div className="ss-home-trust-pills">
                    <span>✦ 1-Minute Minimal Signup</span>
                    <span>✦ Confidential 1-to-1 Match</span>
                    <span>✦ Optional Festive Mini-Games</span>
                  </div>
                </div>

                <div className="ss-home-hero-visual">
                  <div className="ss-home-hero-frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/about/gift-wrapped.jpg"
                      alt="Beautifully wrapped presents in deep forest green, burgundy, and warm ivory with champagne gold bows"
                      loading="eager"
                    />
                    <div className="ss-home-hero-caption">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/header/emerald-gift-3d.webp"
                        alt=""
                        aria-hidden="true"
                        className="ss-home-caption-gift"
                      />
                      <div>
                        <strong>
                          {settings.registrationOpen
                            ? 'Registration Open for 2026'
                            : 'Celebration Roster Locked'}
                        </strong>
                        <span>
                          One Secret Friend · One Thoughtful Gift · Countless
                          Smiles
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. REGISTRATION / MEMBER LOGIN & CELEBRATION JOURNEY */}
            <div className="ss-home-workspace">
              <section id="celebration-auth-card" className="ss-home-auth-card">
                <div className="ss-home-auth-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authTab === 'register'}
                    onClick={() => {
                      setAuthTab('register');
                      setAuthError(null);
                    }}
                    className={`ss-home-auth-tab ${
                      authTab === 'register' ? 'is-active' : ''
                    }`}
                  >
                    Quick Registration
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={authTab === 'login'}
                    onClick={() => {
                      setAuthTab('login');
                      setLoginForm({ email: '', password: '' });
                      setAuthError(null);
                    }}
                    className={`ss-home-auth-tab ${
                      authTab === 'login' ? 'is-active' : ''
                    }`}
                  >
                    Member Login
                  </button>
                </div>

                {authError ? (
                  <div className="alert-error" role="alert">
                    {authError}
                  </div>
                ) : null}

                {authTab === 'register' ? (
                  <form onSubmit={handleRegister} className="form-stack">
                    <div className="ss-home-form-head">
                      <span className="ss-home-kicker">GET STARTED</span>
                      <h2>Join Secret Santa 2026</h2>
                      <p>
                        Minimal 1-minute signup — add your photograph and extra
                        profile hints anytime after signing in.
                      </p>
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
                        placeholder="Your full name"
                        value={regForm.name}
                        onChange={(e) =>
                          setRegForm({ ...regForm, name: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-two-col">
                      <div className="ss-home-field">
                        <label htmlFor="reg-email">
                          OFFICIAL MAIL ID <span className="req">*</span>
                        </label>
                        <input
                          id="reg-email"
                          className="ss-home-input"
                          type="email"
                          required
                          placeholder="your.name@example.org"
                          value={regForm.email}
                          onChange={(e) =>
                            setRegForm({ ...regForm, email: e.target.value })
                          }
                        />
                      </div>

                      <div className="ss-home-field">
                        <label htmlFor="reg-pass">
                          PASSWORD <span className="req">*</span>
                        </label>
                        <input
                          id="reg-pass"
                          className="ss-home-input"
                          type="password"
                          required
                          minLength={6}
                          placeholder="Min 6 characters"
                          value={regForm.password}
                          onChange={(e) =>
                            setRegForm({ ...regForm, password: e.target.value })
                          }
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
                        placeholder="Complete postal address with city, state & PIN code"
                        value={regForm.deliveryAddress}
                        onChange={(e) =>
                          setRegForm({
                            ...regForm,
                            deliveryAddress: e.target.value
                          })
                        }
                      />
                    </div>

                    <div className="ss-home-field">
                      <label htmlFor="reg-wishlist">
                        Wishlist within budget (optional — favorite colors,
                        authors, shirt size, etc.)
                        <span className="field-note">{settings.budgetNote}</span>
                      </label>
                      <textarea
                        id="reg-wishlist"
                        className="ss-home-input"
                        rows={2}
                        placeholder="Optional gift ideas, favorite colors, authors, shirt size..."
                        value={regForm.wishlist}
                        onChange={(e) =>
                          setRegForm({ ...regForm, wishlist: e.target.value })
                        }
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authBusy}
                      className="ss-home-submit-btn"
                    >
                      {authBusy
                        ? 'Creating Account...'
                        : 'Complete Registration'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleLogin} className="form-stack">
                    <div className="ss-home-form-head">
                      <span className="ss-home-kicker">WELCOME BACK</span>
                      <h2>Sign In to Your Account</h2>
                      <p>
                        Access your dashboard, update your gift profile, or
                        unwrap your Secret Santa match.
                      </p>
                    </div>

                    <div className="ss-home-field">
                      <label htmlFor="login-email">
                        MAIL ID <span className="req">*</span>
                      </label>
                      <input
                        id="login-email"
                        className="ss-home-input"
                        type="email"
                        required
                        placeholder="your.name@example.org"
                        value={loginForm.email}
                        onChange={(e) =>
                          setLoginForm({ ...loginForm, email: e.target.value })
                        }
                      />
                    </div>

                    <div className="ss-home-field">
                      <label htmlFor="login-pass">
                        PASSWORD <span className="req">*</span>
                      </label>
                      <input
                        id="login-pass"
                        className="ss-home-input"
                        type="password"
                        required
                        placeholder="Your password"
                        value={loginForm.password}
                        onChange={(e) =>
                          setLoginForm({
                            ...loginForm,
                            password: e.target.value
                          })
                        }
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={authBusy}
                      className="ss-home-submit-btn"
                    >
                      {authBusy ? 'Signing In...' : 'Sign In'}
                    </button>
                  </form>
                )}
              </section>

              <div className="ss-home-side-stack">
                <InvitationSideCard />

                <div className="ss-home-story-callout">
                  <div>
                    <span className="ss-home-callout-kicker">
                      OUR FESTIVE TRADITION
                    </span>
                    <strong>Discover the story &amp; gift inspiration</strong>
                    <p>
                      Explore gift ideas, how the celebration works, and meet
                      the organiser behind our tradition.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPublicPage('about');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="ss-home-callout-link"
                  >
                    Visit About Page →
                  </button>
                </div>
              </div>
            </div>

            {/* 3. EDITORIAL VISUAL HIGHLIGHTS STRIP */}
            <section
              className="ss-home-highlights"
              aria-label="Celebration highlights"
            >
              <article className="ss-home-highlight-card">
                <div className="ss-home-highlight-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/about/step-1-join.jpg"
                    alt="Festive invitation card beside a forest green gift box"
                    loading="lazy"
                  />
                </div>
                <div className="ss-home-highlight-body">
                  <h3>Effortless &amp; Inclusive</h3>
                  <p>
                    Designed for colleagues across cities—register in moments
                    and personalise your gift hints at your own pace.
                  </p>
                </div>
              </article>

              <article className="ss-home-highlight-card">
                <div className="ss-home-highlight-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/about/gift-hampers.jpg"
                    alt="Woven festive gift hamper tied with burgundy and champagne gold ribbon"
                    loading="lazy"
                  />
                </div>
                <div className="ss-home-highlight-body">
                  <h3>Thoughtful Gift Inspiration</h3>
                  <p>
                    From books, mugs and desk greenery to artisanal treats, it
                    is the thought behind the gesture that makes it memorable.
                  </p>
                </div>
              </article>

              <article className="ss-home-highlight-card">
                <div className="ss-home-highlight-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/about/step-4-surprise.jpg"
                    alt="Wrapped emerald and burgundy presents under warm golden lights"
                    loading="lazy"
                  />
                </div>
                <div className="ss-home-highlight-body">
                  <h3>Memorable Gift Reveal</h3>
                  <p>
                    Enjoy light-hearted festive activities or skip straight to
                    the cinematic reveal and keepsake greeting card studio.
                  </p>
                </div>
              </article>
            </section>
          </div>
        ) : null}

        {/* ================================================================
            LOGGED IN — VIEW 1: CLEAN STANDARD DASHBOARD OVERVIEW
           ================================================================ */}
        {user && view === 'overview' ? (
          <div>
            {/* Clean Welcome Header Bar */}
            <section className="dash-welcome-bar">
              <div className="dash-welcome-user">
                {user.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.photoUrl}
                    alt={user.name}
                    className="dash-avatar-lg"
                  />
                ) : (
                  <div className="dash-avatar-lg">{getInitials(user.name)}</div>
                )}
                <div>
                  <h1>Welcome back, {getFirstName(user.name)}</h1>
                  <p>{settings.welcomeMessage}</p>
                </div>
              </div>

              <div className="dash-welcome-actions">
                {user.hasRevealedFriend ? (
                  <button
                    type="button"
                    onClick={() => setGreetingStudioOpen(true)}
                    className="gold-cta-btn"
                  >
                    💌 Create Greeting Card
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setView('games')}
                    className="gold-cta-btn"
                  >
                    🎁 Discover My Friend
                  </button>
                )}
              </div>
            </section>

            {/* 3 Standard KPI / Status Cards */}
            <section className="kpi-grid" aria-label="Dashboard summary">
              <div className="kpi-card">
                <div className="kpi-top">
                  <span className="kpi-label">Secret Santa Match</span>
                  <span
                    className={`status-pill ${
                      user.hasRevealedFriend
                        ? 'green'
                        : settings.drawGenerated
                          ? 'gold'
                          : 'slate'
                    }`}
                  >
                    {user.hasRevealedFriend
                      ? 'Revealed'
                      : settings.drawGenerated
                        ? 'Ready to Unwrap'
                        : 'Draw Pending'}
                  </span>
                </div>
                <div className="kpi-value">
                  {user.hasRevealedFriend && revealedFriend
                    ? revealedFriend.name
                    : settings.drawGenerated
                      ? 'Your match is ready!'
                      : 'Waiting for draw'}
                </div>
                <p className="kpi-sub">
                  {user.hasRevealedFriend
                    ? 'Your permanently assigned Secret Santa recipient.'
                    : settings.drawGenerated
                      ? 'Play an optional game or unwrap right away.'
                      : 'The organizer will unlock the draw once everyone joins.'}
                </p>
                {user.hasRevealedFriend ? (
                  <button
                    type="button"
                    onClick={handleViewFriendInstantly}
                    className="link-btn"
                  >
                    Open full reveal card →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleLaunchHumorousAndCinematicReveal}
                    className="link-btn"
                  >
                    Unwrap now →
                  </button>
                )}
              </div>

              <div className="kpi-card">
                <div className="kpi-top">
                  <span className="kpi-label">Your Gift Profile</span>
                  <span
                    className={`status-pill ${
                      completionPct >= 80 ? 'green' : 'gold'
                    }`}
                  >
                    {completionPct}% Complete
                  </span>
                </div>
                <div className="progress">
                  <div style={{ width: `${completionPct}%` }} />
                </div>
                <p className="kpi-sub">
                  {user.photoUrl
                    ? 'Photo and delivery details saved for your Secret Santa.'
                    : 'Add a profile photo or extra gift hints to help your Santa.'}
                </p>
                <button
                  type="button"
                  onClick={() => setView('profile')}
                  className="link-btn"
                >
                  Edit profile &amp; photo →
                </button>
              </div>

              <div className="kpi-card">
                <div className="kpi-top">
                  <span className="kpi-label">Festive Activities</span>
                  <span className="status-pill slate">6 Mini-Games</span>
                </div>
                <div className="kpi-value">Play or Create Cards</div>
                <p className="kpi-sub">
                  Try the Mystery Gift Box, Magic Wheel, Snow Globe, or design a
                  festive greeting card.
                </p>
                <button
                  type="button"
                  onClick={() => setView('games')}
                  className="link-btn"
                >
                  Explore festive games →
                </button>
              </div>
            </section>

            {/* Standard 2-Column Workspace */}
            <div className="dash-workspace-grid">
              {/* LEFT: Matched Friend Details OR Unwrap Prompt */}
              {user.hasRevealedFriend && revealedFriend ? (
                <section className="matched-friend-panel">
                  <div className="matched-friend-top">
                    <div className="matched-person">
                      {revealedFriend.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={revealedFriend.photoUrl}
                          alt={revealedFriend.name}
                          className="matched-avatar"
                        />
                      ) : (
                        <div className="matched-avatar">
                          {getInitials(revealedFriend.name)}
                        </div>
                      )}
                      <div>
                        <span className="small-title">
                          Your Assigned Secret Santa Friend
                        </span>
                        <h2>{revealedFriend.name}</h2>
                        <div className="matched-meta">
                          {[
                            revealedFriend.department,
                            [revealedFriend.city, revealedFriend.state]
                              .filter(Boolean)
                              .join(', ')
                          ]
                            .filter(Boolean)
                            .join(' · ') || 'Registered Participant'}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyApprovedDetails(revealedFriend)}
                      className="secondary"
                    >
                      📋 Copy All Details
                    </button>
                  </div>

                  <div className="matched-body">
                    {revealedFriend.bio ? (
                      <div
                        className="info-block"
                        style={{
                          background: '#fdf9ee',
                          borderColor: '#ecd594'
                        }}
                      >
                        <div className="info-block-label">
                          Note from {getFirstName(revealedFriend.name)}
                        </div>
                        <div className="info-block-val">
                          &ldquo;{revealedFriend.bio}&rdquo;
                        </div>
                      </div>
                    ) : null}

                    <div className="info-block">
                      <div className="info-block-head">
                        <span className="info-block-label">
                          Delivery Address (For Gift)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              revealedFriend.deliveryAddress,
                              'Delivery address'
                            )
                          }
                          className="mini-copy-btn"
                        >
                          Copy
                        </button>
                      </div>
                      <div className="info-block-val">
                        {revealedFriend.deliveryAddress}
                        {revealedFriend.phone
                          ? `\nCourier Phone: ${revealedFriend.phone}`
                          : ''}
                      </div>
                    </div>

                    <div className="info-block">
                      <div className="info-block-head">
                        <span className="info-block-label">Mail ID</span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(revealedFriend.email, 'Mail ID')
                          }
                          className="mini-copy-btn"
                        >
                          Copy
                        </button>
                      </div>
                      <div className="info-block-val">{revealedFriend.email}</div>
                    </div>

                    <div className="info-block">
                      <div className="info-block-label">
                        Wishlist &amp; Gift Preferences
                      </div>
                      <div className="info-block-val">
                        {revealedFriend.wishlist ||
                          'No specific wishlist entered — surprise them with any thoughtful gift!'}
                        {revealedFriend.favoriteColorsOrSizes
                          ? `\nColors / Authors / Sizes: ${revealedFriend.favoriteColorsOrSizes}`
                          : ''}
                        {revealedFriend.hobbies
                          ? `\nInterests: ${revealedFriend.hobbies}`
                          : ''}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
                      <button
                        type="button"
                        onClick={() => setGreetingStudioOpen(true)}
                        className="primary"
                      >
                        💌 Create Greeting Card
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRevealInstantMode(false);
                          setRevealOverlayOpen(true);
                        }}
                        className="secondary"
                      >
                        ✨ Replay Reveal Animation
                      </button>
                    </div>
                  </div>
                </section>
              ) : (
                <section className="card">
                  <span className="small-title">Your Secret Santa Reveal</span>
                  <h2>Ready to Discover Your Friend?</h2>
                  <p>
                    {settings.drawGenerated
                      ? 'The Secret Santa draw is open! Enjoy a quick 10-second festive activity to unwrap your match, or skip straight to the reveal.'
                      : 'You are registered for Secret Santa 2026! While everyone finishes joining, you can preview the festive mini-games or add your photo and wishlist hints.'}
                  </p>

                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setView('games')}
                      className="primary"
                    >
                      🎮 Play a Festive Activity
                    </button>
                    <button
                      type="button"
                      onClick={handleLaunchHumorousAndCinematicReveal}
                      className="gold-outline-btn"
                    >
                      🎁 Skip Games &amp; Reveal My Friend
                    </button>
                  </div>
                </section>
              )}

              {/* RIGHT: User's Own Saved Delivery & Wishlist Snapshot */}
              <aside className="card">
                <div className="heading-row" style={{ marginBottom: 12 }}>
                  <div>
                    <span className="small-title">What Your Santa Sees</span>
                    <h2 style={{ fontSize: 19, margin: '3px 0 0' }}>
                      Your Gift Details
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setView('profile')}
                    className="secondary"
                    style={{ minHeight: 36, padding: '6px 12px', fontSize: 13 }}
                  >
                    Edit
                  </button>
                </div>

                <div className="form-stack">
                  <div className="info-block">
                    <span className="info-block-label">Your Delivery Address</span>
                    <div className="info-block-val">{user.deliveryAddress}</div>
                  </div>

                  <div className="info-block">
                    <span className="info-block-label">Your Wishlist</span>
                    <div className="info-block-val">
                      {user.wishlist || 'None added yet — click Edit to add ideas.'}
                    </div>
                  </div>

                  {user.favoriteColorsOrSizes || user.hobbies ? (
                    <div className="info-block">
                      <span className="info-block-label">Extra Hints</span>
                      <div className="info-block-val">
                        {[user.favoriteColorsOrSizes, user.hobbies]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    </div>
                  ) : null}
                </div>
              </aside>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            LOGGED IN — VIEW 2: SIX FESTIVE ACTIVITIES
           ================================================================ */}
        {user && view === 'games' ? (
          <FestiveActivities
            key={homeResetKey}
            firstName={getFirstName(user.name)}
            hasRevealedFriend={Boolean(user.hasRevealedFriend)}
            reducedMotion={reducedMotion}
            soundEnabled={soundEnabled}
            onTriggerReveal={handleLaunchHumorousAndCinematicReveal}
            onViewFriendInstant={handleViewFriendInstantly}
            onOpenGreetingCard={() => setGreetingStudioOpen(true)}
          />
        ) : null}

        {/* ================================================================
            LOGGED IN — VIEW 3: MY PROFILE SETTINGS
           ================================================================ */}
        {user && view === 'profile' ? (
          <div className="dash-workspace-grid" style={{ marginTop: 0 }}>
            <section className="card">
              <div className="heading-row">
                <div>
                  <span className="small-title">Account &amp; Preferences</span>
                  <h2>My Profile</h2>
                </div>
                <span className="badge">{user.email}</span>
              </div>
              <p>
                Details saved here are shared privately only with the one
                participant matched as your Secret Santa.
              </p>

              {profileErr ? (
                <div className="alert-error" role="alert">
                  {profileErr}
                </div>
              ) : null}
              {profileMsg ? (
                <div className="alert-ok" role="status">
                  {profileMsg}
                </div>
              ) : null}

              <div className="photo-uploader">
                {profileForm.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profileForm.photoUrl}
                    alt={profileForm.name}
                    className="photo-preview"
                  />
                ) : (
                  <div className="photo-preview">
                    {getInitials(profileForm.name || user.name)}
                  </div>
                )}

                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong style={{ display: 'block', color: 'var(--midnight)' }}>
                    Profile Photograph
                  </strong>
                  <span className="field-note" style={{ marginBottom: 10 }}>
                    Upload a JPG, PNG, or WebP photograph so your Secret Santa
                    recognizes you.
                  </span>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <label className="secondary" style={{ cursor: 'pointer' }}>
                      📷 Upload Photo
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handlePhotoSelect}
                        style={{ display: 'none' }}
                      />
                    </label>
                    {profileForm.photoUrl ? (
                      <button
                        type="button"
                        className="secondary"
                        onClick={() =>
                          setProfileForm((prev) => ({ ...prev, photoUrl: '' }))
                        }
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="form-stack">
                <div className="field-card">
                  <label htmlFor="prof-name">
                    NAME <span className="req">*</span>
                  </label>
                  <input
                    id="prof-name"
                    className="field-input"
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, name: e.target.value })
                    }
                  />
                </div>

                <div className="field-card">
                  <label htmlFor="prof-addr">
                    DELIVERY Address (For GIFT) <span className="req">*</span>
                  </label>
                  <textarea
                    id="prof-addr"
                    className="field-input"
                    rows={2}
                    required
                    value={profileForm.deliveryAddress}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        deliveryAddress: e.target.value
                      })
                    }
                  />
                </div>

                <div className="field-card">
                  <label htmlFor="prof-wish">
                    Wishlist within budget
                    <span className="field-note">{settings.budgetNote}</span>
                  </label>
                  <textarea
                    id="prof-wish"
                    className="field-input"
                    rows={2}
                    value={profileForm.wishlist}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, wishlist: e.target.value })
                    }
                  />
                </div>

                <div className="section-divider">
                  <span className="small-title">Optional Additional Hints</span>
                </div>

                <div className="form-two-col">
                  <div className="field-card">
                    <label htmlFor="prof-city">City</label>
                    <input
                      id="prof-city"
                      className="field-input"
                      type="text"
                      placeholder="e.g., Bengaluru"
                      value={profileForm.city}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, city: e.target.value })
                      }
                    />
                  </div>

                  <div className="field-card">
                    <label htmlFor="prof-state">State</label>
                    <input
                      id="prof-state"
                      className="field-input"
                      type="text"
                      placeholder="e.g., Karnataka"
                      value={profileForm.state}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, state: e.target.value })
                      }
                    />
                  </div>

                  <div className="field-card">
                    <label htmlFor="prof-dept">Department / Area</label>
                    <input
                      id="prof-dept"
                      className="field-input"
                      type="text"
                      placeholder="e.g., Computer Science"
                      value={profileForm.department}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          department: e.target.value
                        })
                      }
                    />
                  </div>

                  <div className="field-card">
                    <label htmlFor="prof-phone">
                      Courier Contact Phone (Optional)
                    </label>
                    <input
                      id="prof-phone"
                      className="field-input"
                      type="tel"
                      placeholder="Optional phone for parcel delivery"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, phone: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="field-card">
                  <label htmlFor="prof-colors">
                    Favorite Colors, Authors, or Shirt Size
                  </label>
                  <input
                    id="prof-colors"
                    className="field-input"
                    type="text"
                    placeholder="e.g., Navy blue, R.K. Narayan, Shirt size L"
                    value={profileForm.favoriteColorsOrSizes}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        favoriteColorsOrSizes: e.target.value
                      })
                    }
                  />
                </div>

                <div className="field-card">
                  <label htmlFor="prof-hobbies">Hobbies &amp; Interests</label>
                  <input
                    id="prof-hobbies"
                    className="field-input"
                    type="text"
                    placeholder="e.g., Reading, music, gardening, filter coffee"
                    value={profileForm.hobbies}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, hobbies: e.target.value })
                    }
                  />
                </div>

                <div className="field-card">
                  <label htmlFor="prof-bio">
                    Short Note for Your Secret Santa
                  </label>
                  <textarea
                    id="prof-bio"
                    className="field-input"
                    rows={2}
                    placeholder="Share a warm festive hello!"
                    value={profileForm.bio}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, bio: e.target.value })
                    }
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="primary"
                  >
                    {profileSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setView('overview')}
                  >
                    Back to Dashboard
                  </button>
                </div>
              </form>
            </section>

            <InvitationSideCard />
          </div>
        ) : null}

        {/* ================================================================
            LOGGED IN — VIEW 4: ABOUT PAGE
           ================================================================ */}
        {user && view === 'about' ? (
          <AboutSection
            reducedMotion={reducedMotion}
            onJoinCelebration={() => {
              setView('overview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToHome={() => {
              setView('overview');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : null}
      </main>

      <LuxuryFooter
        isLoggedIn={Boolean(user)}
        onNavigateHome={() => {
          setPublicPage('home');
          setAuthTab('register');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateAbout={() => {
          if (user) setView('about');
          else setPublicPage('about');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateJoin={() => {
          setPublicPage('home');
          setAuthTab('register');
          setAuthError(null);
          setTimeout(() => {
            document
              .getElementById('celebration-auth-card')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 40);
        }}
        onNavigateLogin={() => {
          setPublicPage('home');
          setAuthTab('login');
          setLoginForm({ email: '', password: '' });
          setAuthError(null);
          setTimeout(() => {
            document
              .getElementById('celebration-auth-card')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 40);
        }}
        onNavigateDashboard={() => {
          setView('overview');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateGames={() => {
          setHomeResetKey((k) => k + 1);
          setView('games');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateProfile={() => {
          setView('profile');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <HumorousLoadingModal
        open={humorousLoading}
        reducedMotion={reducedMotion}
      />

      <CinematicRevealOverlay
        open={revealOverlayOpen}
        friend={revealedFriend}
        instantMode={revealInstantMode}
        reducedMotion={reducedMotion}
        soundEnabled={soundEnabled}
        onCopyDetails={handleCopyApprovedDetails}
        onOpenGreetingCard={() => {
          setRevealOverlayOpen(false);
          setGreetingStudioOpen(true);
        }}
        onClose={() => setRevealOverlayOpen(false)}
      />

      <GreetingCardStudio
        open={greetingStudioOpen}
        friendName={revealedFriend?.name || ''}
        onClose={() => setGreetingStudioOpen(false)}
      />

      {toastText ? (
        <div id="toast" role="status">
          {toastText}
        </div>
      ) : null}
    </>
  );
}
