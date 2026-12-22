'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatedYearBadge } from '@/components/AnimatedYearBadge';

interface EventSettingsData {
  welcomeTitle: string;
  welcomeMessage: string;
  budgetNote: string;
  registrationOpen: boolean;
  drawGenerated: boolean;
  drawGeneratedAt: string | null;
}

interface RosterMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  department: string;
  deliveryAddress: string;
  wishlist: string;
  hasPhoto: boolean;
  hasWishlist: boolean;
  hasRevealedFriend: boolean;
  revealedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

interface AdminData {
  stats: {
    totalFaculty: number;
    revealedCount: number;
    pendingRevealCount: number;
    wishlistCount: number;
    photoCount: number;
    citiesCount: number;
    statesCount: number;
  };
  settings: EventSettingsData;
  roster: RosterMember[];
}

type AdminTab = 'overview' | 'participants' | 'import' | 'settings';
type RosterFilter =
  | 'all'
  | 'revealed'
  | 'pending'
  | 'wishlist'
  | 'no_wishlist';

function getInitials(name: string): string {
  return (
    name
      .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s*/i, '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'SS'
  );
}

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function parsePreviewRows(csvText: string) {
  const trimmed = csvText.trim();
  if (!trimmed) return { headers: [] as string[], rows: [] as Array<{ name: string; email: string; city: string; state: string; valid: boolean }> };

  const lines = trimmed
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return { headers: [], rows: [] };
  const delim = lines[0].includes('\t') ? '\t' : ',';
  const splitLine = (line: string) => {
    const cells: string[] = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') inQ = !inQ;
      else if (ch === delim && !inQ) {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    return cells;
  };

  const headers = splitLine(lines[0]).map((h) => h.toLowerCase());
  const idxName = headers.findIndex((h) => h.includes('name'));
  const idxEmail = headers.findIndex((h) => h.includes('mail'));
  const idxCity = headers.findIndex((h) => h.includes('city'));
  const idxState = headers.findIndex((h) => h.includes('state'));

  if (idxName === -1 || idxEmail === -1) return { headers, rows: [] };

  const seen = new Set<string>();
  const rows = lines.slice(1).map((line) => {
    const cols = splitLine(line);
    const name = (cols[idxName] || '').trim();
    const email = (cols[idxEmail] || '').trim().toLowerCase();
    const city = idxCity >= 0 ? (cols[idxCity] || '').trim() : '';
    const state = idxState >= 0 ? (cols[idxState] || '').trim() : '';
    const valid =
      Boolean(name) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      email !== 'admin' &&
      !seen.has(email);
    if (email) seen.add(email);
    return { name, email, city, state, valid };
  });

  return { headers, rows };
}

function OverviewIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="1.8" stroke="currentColor" strokeWidth="1.85" />
      <rect x="13.3" y="3.5" width="7.2" height="7.2" rx="1.8" stroke="currentColor" strokeWidth="1.85" />
      <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="1.8" stroke="currentColor" strokeWidth="1.85" />
      <rect x="13.3" y="13.3" width="7.2" height="7.2" rx="1.8" stroke="currentColor" strokeWidth="1.85" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9.2" cy="8.2" r="3.3" stroke="currentColor" strokeWidth="1.85" />
      <path d="M3.5 19.2C4.2 16.1 6.4 14.3 9.2 14.3C12 14.3 14.2 16.1 14.9 19.2" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
      <circle cx="16.8" cy="9.2" r="2.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M16.2 14.6C18.4 14.8 20 16.3 20.5 18.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function ImportIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3.8V14.8M12 14.8L7.8 10.6M12 14.8L16.2 10.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.2 15.8V18.4C4.2 19.4 5 20.2 6 20.2H18C19 20.2 19.8 19.4 19.8 18.4V15.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.85" />
      <path
        d="M19.4 15A1.65 1.65 0 0 0 19.7 16.8L19.8 16.9A2 2 0 1 1 17 19.7L16.9 19.6A1.65 1.65 0 0 0 15.1 19.3A1.65 1.65 0 0 0 14 20.8V21A2 2 0 1 1 10 21V20.9A1.65 1.65 0 0 0 8.9 19.4A1.65 1.65 0 0 0 7.1 19.7L7 19.8A2 2 0 1 1 4.2 17L4.3 16.9A1.65 1.65 0 0 0 4.6 15.1A1.65 1.65 0 0 0 3.1 14H3A2 2 0 1 1 3 10H3.1A1.65 1.65 0 0 0 4.6 8.9A1.65 1.65 0 0 0 4.3 7.1L4.2 7A2 2 0 1 1 7 4.2L7.1 4.3A1.65 1.65 0 0 0 8.9 4.6H9A1.65 1.65 0 0 0 10 3.1V3A2 2 0 1 1 14 3V3.1A1.65 1.65 0 0 0 15 4.6A1.65 1.65 0 0 0 16.8 4.3L16.9 4.2A2 2 0 1 1 19.7 7L19.6 7.1A1.65 1.65 0 0 0 19.3 8.9V9A1.65 1.65 0 0 0 20.8 10H21A2 2 0 1 1 21 14H20.9A1.65 1.65 0 0 0 19.4 15Z"
        stroke="currentColor"
        strokeWidth="1.65"
      />
    </svg>
  );
}

export function AdminConsoleApp({
  initiallyAuthenticated
}: {
  initiallyAuthenticated: boolean;
}) {
  const [isAuthed, setIsAuthed] = useState(initiallyAuthenticated);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Admin Workspace Data
  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [adminBusy, setAdminBusy] = useState(false);

  // Settings Editor
  const [adminSettingsForm, setAdminSettingsForm] = useState({
    welcomeTitle: 'Welcome to Secret Santa 2026',
    welcomeMessage:
      'Unwrap your Secret Santa match, explore a quick festive game if you like, and keep your delivery address and gift preferences up to date in My Profile.',
    budgetNote:
      'Note: Gifts other than wishlist may also be selected by the respective Secret Santa.',
    registrationOpen: true
  });

  // Participants Directory Filters & Modals
  const [searchQuery, setSearchQuery] = useState('');
  const [rosterFilter, setRosterFilter] = useState<RosterFilter>('all');
  const [memberModalMode, setMemberModalMode] = useState<'create' | 'edit' | null>(
    null
  );
  const [memberForm, setMemberForm] = useState({
    id: '',
    name: '',
    email: '',
    password: '',
    city: '',
    state: '',
    department: '',
    deliveryAddress: '',
    wishlist: ''
  });

  const [passwordModalMember, setPasswordModalMember] =
    useState<RosterMember | null>(null);
  const [newMemberPassword, setNewMemberPassword] = useState('');

  const [deleteModalMember, setDeleteModalMember] =
    useState<RosterMember | null>(null);

  // Draw Confirmation & Reset Modals
  const [drawConfirmOpen, setDrawConfirmOpen] = useState(false);
  const [resetDrawOpen, setResetDrawOpen] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');

  // Bulk CSV Import
  const [csvImportText, setCsvImportText] = useState('');

  // Toast
  const [toastText, setToastText] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastText(null), 3500);
  }, []);

  const loadAdminOverview = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/admin');
      if (!res.ok) {
        if (res.status === 403 || res.status === 401) {
          setIsAuthed(false);
        }
        return;
      }
      const d = (await res.json()) as AdminData;
      setAdminData(d);
      setAdminSettingsForm({
        welcomeTitle: d.settings.welcomeTitle,
        welcomeMessage: d.settings.welcomeMessage,
        budgetNote: d.settings.budgetNote,
        registrationOpen: d.settings.registrationOpen
      });
    } catch {
      notify('Unable to refresh organizer data.');
    } finally {
      setLoadingData(false);
    }
  }, [notify]);

  useEffect(() => {
    if (isAuthed) {
      loadAdminOverview();
    }
  }, [isAuthed, loadAdminOverview]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminPortal: true,
          username: username.trim().toLowerCase(),
          password
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Invalid admin username or password.');
      } else {
        setIsAuthed(true);
        setPassword('');
        notify('Welcome to the Organizer Executive Console.');
      }
    } catch {
      setLoginError('Network error. Please try again.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleAdminLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setIsAuthed(false);
    setAdminData(null);
    notify('Signed out of Organizer Console.');
  };

  const handleAdminAction = async (
    action: string,
    extra?: Record<string, unknown>,
    onSuccess?: () => void
  ) => {
    setAdminBusy(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra })
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'Operation could not be completed.');
      } else {
        notify(data.message || 'Changes saved.');
        if (onSuccess) onSuccess();
        await loadAdminOverview();
      }
    } catch {
      notify('Network error while executing action.');
    } finally {
      setAdminBusy(false);
    }
  };

  const filteredRoster = useMemo(() => {
    if (!adminData) return [];
    const q = searchQuery.trim().toLowerCase();
    return adminData.roster.filter((m) => {
      if (rosterFilter === 'revealed' && !m.hasRevealedFriend) return false;
      if (rosterFilter === 'pending' && m.hasRevealedFriend) return false;
      if (rosterFilter === 'wishlist' && !m.hasWishlist) return false;
      if (rosterFilter === 'no_wishlist' && m.hasWishlist) return false;

      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.city.toLowerCase().includes(q) ||
        m.state.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q)
      );
    });
  }, [adminData, searchQuery, rosterFilter]);

  const csvPreview = useMemo(
    () => parsePreviewRows(csvImportText),
    [csvImportText]
  );

  const handleCsvFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvImportText(text);
    e.target.value = '';
  };

  const handleDownloadSampleCsv = () => {
    const sample =
      'Name,Email,City,State,Department,Delivery Address,Wishlist\n' +
      'Dr. Kavya Shah,kavya.shah@example.org,Ahmedabad,Gujarat,Computer Science,"14 Navrangpura Enclave, Ahmedabad, Gujarat 380009","Hardcover fiction, artisanal tea"\n' +
      'Prof. Vikram Nair,vikram.nair@example.org,Kochi,Kerala,Electronics,"204 Marine Drive, Kochi, Kerala 682031","Desk plant, dark roast coffee, navy mug"\n';
    const url = URL.createObjectURL(new Blob([sample], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Secret-Santa-Sample-Import.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyRegistrationLink = async () => {
    const shareUrl = `${window.location.origin}/register`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify(`Direct registration link copied: ${shareUrl}`);
    } catch {
      notify(shareUrl);
    }
  };

  const handleDownloadRosterCsv = () => {
    if (!adminData) return;
    // Neutralize CSV formula injection (=, +, -, @, tab, CR) and quote commas/newlines
    const esc = (rawVal: string) => {
      const safe = /^[=+\-@\t\r]/.test(rawVal) ? `'${rawVal}` : rawVal;
      return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    };
    const csv =
      'Name,Email ID,Phone Number,City,State,Department,Photo Uploaded,Wishlist Added,Reveal Status,Joined Date\n' +
      adminData.roster
        .map((p) =>
          [
            p.name,
            p.email,
            p.phone || '-',
            p.city || '-',
            p.state || '-',
            p.department || '-',
            p.hasPhoto ? 'Yes' : 'No',
            p.hasWishlist ? 'Yes' : 'No',
            p.hasRevealedFriend ? 'Revealed' : 'Registered',
            formatShortDate(p.createdAt)
          ]
            .map(esc)
            .join(',')
        )
        .join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Secret-Santa-2026-Participation-Report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const openCreateParticipantModal = () => {
    setMemberForm({
      id: '',
      name: '',
      email: '',
      password: '',
      city: '',
      state: '',
      department: '',
      deliveryAddress: '',
      wishlist: ''
    });
    setMemberModalMode('create');
  };

  const openEditParticipantModal = (m: RosterMember) => {
    setMemberForm({
      id: m.id,
      name: m.name,
      email: m.email,
      password: '',
      city: m.city,
      state: m.state,
      department: m.department,
      deliveryAddress: m.deliveryAddress,
      wishlist: m.wishlist
    });
    setMemberModalMode('edit');
  };

  const handleSaveParticipantModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (memberModalMode === 'create') {
      await handleAdminAction(
        'create_participant',
        {
          name: memberForm.name,
          email: memberForm.email,
          password: memberForm.password || 'SecretSanta@2026',
          city: memberForm.city,
          state: memberForm.state,
          department: memberForm.department,
          deliveryAddress: memberForm.deliveryAddress,
          wishlist: memberForm.wishlist
        },
        () => setMemberModalMode(null)
      );
    } else if (memberModalMode === 'edit') {
      await handleAdminAction(
        'update_participant',
        {
          id: memberForm.id,
          name: memberForm.name,
          city: memberForm.city,
          state: memberForm.state,
          department: memberForm.department,
          deliveryAddress: memberForm.deliveryAddress,
          wishlist: memberForm.wishlist
        },
        () => setMemberModalMode(null)
      );
    }
  };

  const revealPct =
    adminData && adminData.stats.totalFaculty > 0
      ? Math.round(
          (adminData.stats.revealedCount / adminData.stats.totalFaculty) * 100
        )
      : 0;

  const wishlistPct =
    adminData && adminData.stats.totalFaculty > 0
      ? Math.round(
          (adminData.stats.wishlistCount / adminData.stats.totalFaculty) * 100
        )
      : 0;

  return (
    <div className="adm-exec-page">
      {/* ====================================================================
          CONTAINED FLOATING LUXURY HEADER (UNIFIED WITH PUBLIC FRONTEND UI)
         ==================================================================== */}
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
              href="/admin"
              className="lux-hdr-brand"
              aria-label="Secret Santa Organizer Console"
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
                <span className="lux-hdr-brand-name">Secret Santa</span>
                <AnimatedYearBadge />
                <span className="adm-exec-brand-tag">Admin</span>
              </span>
            </Link>

            {/* Desktop Contained Navigation Pills */}
            <nav className="lux-hdr-nav" aria-label="Organizer navigation">
              {isAuthed ? (
                <>
                  <div className="lux-hdr-pill-dock">
                    <button
                      type="button"
                      onClick={() => setActiveTab('overview')}
                      className={`lux-hdr-pill ${
                        activeTab === 'overview' ? 'is-active' : ''
                      }`}
                    >
                      Overview
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('participants')}
                      className={`lux-hdr-pill ${
                        activeTab === 'participants' ? 'is-active' : ''
                      }`}
                    >
                      Participants
                      {adminData ? (
                        <span className="adm-exec-count-chip">
                          {adminData.stats.totalFaculty}
                        </span>
                      ) : null}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('import')}
                      className={`lux-hdr-pill ${
                        activeTab === 'import' ? 'is-active' : ''
                      }`}
                    >
                      Bulk Import
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      className={`lux-hdr-pill ${
                        activeTab === 'settings' ? 'is-active' : ''
                      }`}
                    >
                      Settings
                    </button>
                  </div>

                  <div className="lux-hdr-account-group">
                    <Link href="/" className="adm-exec-public-link">
                      Public Site ↗
                    </Link>
                    <button
                      type="button"
                      onClick={handleAdminLogout}
                      className="lux-hdr-signout"
                    >
                      Sign out
                    </button>
                  </div>
                </>
              ) : (
                <Link href="/" className="adm-exec-public-link">
                  ← Return to Public Site
                </Link>
              )}
            </nav>

            {/* Mobile Top-Right Quick Action */}
            <div className="lux-hdr-mobile-top-action">
              {isAuthed ? (
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="lux-mob-top-pill is-signout"
                >
                  Sign out
                </button>
              ) : (
                <Link
                  href="/"
                  className="lux-mob-top-pill"
                  style={{ textDecoration: 'none' }}
                >
                  Public Site
                </Link>
              )}
            </div>
          </header>

          <div className="lux-hdr-gold-line" aria-hidden="true" />
        </div>
      </div>

      {/* ====================================================================
          MOBILE 3D BOTTOM NAVIGATION DOCK FOR ORGANIZER (WHEN AUTHENTICATED)
         ==================================================================== */}
      {isAuthed ? (
        <nav
          className="lux-mob-3d-dock"
          aria-label="Mobile organizer navigation"
        >
          <div className="lux-mob-3d-track cols-4">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`lux-mob-3d-tab ${
                activeTab === 'overview' ? 'is-active' : ''
              }`}
            >
              <span className="lux-mob-3d-cap">
                <OverviewIcon />
              </span>
              <span className="lux-mob-3d-label">Overview</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('participants')}
              className={`lux-mob-3d-tab ${
                activeTab === 'participants' ? 'is-active' : ''
              }`}
            >
              <span className="lux-mob-3d-cap">
                <UsersIcon />
              </span>
              <span className="lux-mob-3d-label">Roster</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('import')}
              className={`lux-mob-3d-tab ${
                activeTab === 'import' ? 'is-active' : ''
              }`}
            >
              <span className="lux-mob-3d-cap">
                <ImportIcon />
              </span>
              <span className="lux-mob-3d-label">Import</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`lux-mob-3d-tab ${
                activeTab === 'settings' ? 'is-active' : ''
              }`}
            >
              <span className="lux-mob-3d-cap">
                <SettingsIcon />
              </span>
              <span className="lux-mob-3d-label">Settings</span>
            </button>
          </div>
        </nav>
      ) : null}

      {/* ====================================================================
          MAIN CONTENT AREA
         ==================================================================== */}
      <main>
        {!isAuthed ? (
          /* ---------------- EXECUTIVE ORGANIZER LOGIN SUITE ---------------- */
          <section className="adm-exec-login-wrap">
            <div className="adm-exec-login-card">
              <div className="adm-exec-login-banner">
                <span className="adm-exec-kicker">
                  RESTRICTED ORGANIZER PORTAL
                </span>
                <h1>Executive Administration</h1>
                <p>
                  Manage participant roster readiness, welcome messaging, and
                  the confidential Secret Santa 1-to-1 gift draw.
                </p>
              </div>

              <div className="adm-exec-login-body">
                {loginError ? (
                  <div className="alert-error" role="alert">
                    {loginError}
                  </div>
                ) : null}

                <form onSubmit={handleAdminLogin} className="form-stack">
                  <div className="ss-home-field">
                    <label htmlFor="adm-username">
                      ADMINISTRATOR ID <span className="req">*</span>
                    </label>
                    <input
                      id="adm-username"
                      type="text"
                      required
                      autoComplete="username"
                      placeholder="Enter organizer username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="ss-home-input"
                    />
                  </div>

                  <div className="ss-home-field">
                    <label htmlFor="adm-password">
                      PASSWORD <span className="req">*</span>
                    </label>
                    <div className="adm-exec-pass-row">
                      <input
                        id="adm-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        placeholder="Enter organizer password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="ss-home-input"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="adm-exec-pass-toggle"
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loginBusy}
                    className="ss-home-submit-btn"
                  >
                    {loginBusy
                      ? 'Authenticating...'
                      : 'Sign In to Executive Console'}
                  </button>
                </form>

                <p className="adm-exec-login-note">
                  Protected by HTTP-only signed session tokens. Individual gift
                  pairings remain sealed in Neon Postgres and are never displayed.
                </p>
              </div>
            </div>
          </section>
        ) : (
          /* ---------------- AUTHENTICATED EXECUTIVE WORKSPACE ---------------- */
          <div className="adm-exec-workspace">
            {/* TOP COMMAND HERO BAR */}
            <section className="adm-exec-command-hero">
              <div className="adm-exec-command-copy">
                <div className="adm-exec-status-row">
                  <span className="adm-exec-kicker">
                    ORGANIZER COMMAND CENTER
                  </span>
                  {adminData ? (
                    <span
                      className={`adm-exec-live-badge ${
                        adminData.settings.drawGenerated
                          ? 'is-locked'
                          : adminData.settings.registrationOpen
                            ? 'is-open'
                            : 'is-paused'
                      }`}
                    >
                      {adminData.settings.drawGenerated
                        ? `Draw Locked · ${formatShortDate(
                            adminData.settings.drawGeneratedAt
                          )}`
                        : adminData.settings.registrationOpen
                          ? 'Registration Open'
                          : 'Registration Paused'}
                    </span>
                  ) : null}
                </div>

                <h1>Secret Santa 2026 Administration</h1>
                <p>
                  Monitor participation across cities, curate welcome messaging,
                  and orchestrate the confidential gift exchange.
                </p>
              </div>

              <div className="adm-exec-command-actions">
                <button
                  type="button"
                  onClick={handleCopyRegistrationLink}
                  className="adm-exec-btn-gold"
                >
                  🔗 Copy Registration Link (/register)
                </button>

                {adminData ? (
                  <button
                    type="button"
                    disabled={adminBusy}
                    onClick={() =>
                      handleAdminAction('toggle_registration', {
                        registrationOpen: !adminData.settings.registrationOpen
                      })
                    }
                    className="adm-exec-btn-glass"
                  >
                    {adminData.settings.registrationOpen
                      ? 'Pause Registration'
                      : 'Reopen Registration'}
                  </button>
                ) : null}

                <button
                  type="button"
                  disabled={loadingData || adminBusy}
                  onClick={loadAdminOverview}
                  className="adm-exec-btn-glass"
                >
                  {loadingData ? 'Refreshing...' : '↻ Refresh'}
                </button>

                <button
                  type="button"
                  disabled={!adminData || adminData.roster.length === 0}
                  onClick={handleDownloadRosterCsv}
                  className="adm-exec-btn-glass"
                >
                  ⬇ Export Report (.CSV)
                </button>
              </div>
            </section>

            {/* ==============================================================
                TAB 1: EXECUTIVE OVERVIEW
               ============================================================== */}
            {activeTab === 'overview' && adminData ? (
              <>
                {/* 6 Standardized Executive KPI Cards */}
                <section
                  className="adm-exec-kpi-grid"
                  aria-label="Key celebration metrics"
                >
                  <article className="adm-exec-kpi-card">
                    <div className="adm-exec-kpi-head">
                      <span>Total Participants</span>
                      <span className="adm-exec-kpi-pill emerald">Active</span>
                    </div>
                    <strong className="adm-exec-kpi-num">
                      {adminData.stats.totalFaculty}
                    </strong>
                    <p>Registered colleagues in the celebration roster</p>
                  </article>

                  <article className="adm-exec-kpi-card">
                    <div className="adm-exec-kpi-head">
                      <span>Friends Revealed</span>
                      <span className="adm-exec-kpi-pill gold">
                        {revealPct}%
                      </span>
                    </div>
                    <strong className="adm-exec-kpi-num">
                      {adminData.stats.revealedCount}{' '}
                      <small>/ {adminData.stats.totalFaculty}</small>
                    </strong>
                    <div className="adm-exec-meter">
                      <div style={{ width: `${revealPct}%` }} />
                    </div>
                  </article>

                  <article className="adm-exec-kpi-card">
                    <div className="adm-exec-kpi-head">
                      <span>Pending Unwraps</span>
                      <span className="adm-exec-kpi-pill burgundy">Queue</span>
                    </div>
                    <strong className="adm-exec-kpi-num">
                      {adminData.stats.pendingRevealCount}
                    </strong>
                    <p>
                      {adminData.settings.drawGenerated
                        ? 'Participants yet to open their gift reveal'
                        : 'Waiting for organizer to generate draw'}
                    </p>
                  </article>

                  <article className="adm-exec-kpi-card">
                    <div className="adm-exec-kpi-head">
                      <span>Wishlist Coverage</span>
                      <span className="adm-exec-kpi-pill gold">
                        {wishlistPct}%
                      </span>
                    </div>
                    <strong className="adm-exec-kpi-num">
                      {adminData.stats.wishlistCount}
                    </strong>
                    <p>Participants who added helpful gift preferences</p>
                  </article>

                  <article className="adm-exec-kpi-card">
                    <div className="adm-exec-kpi-head">
                      <span>Geographic Reach</span>
                      <span className="adm-exec-kpi-pill emerald">India</span>
                    </div>
                    <strong className="adm-exec-kpi-num">
                      {adminData.stats.citiesCount || 1}{' '}
                      <small>
                        {adminData.stats.citiesCount === 1 ? 'City' : 'Cities'}
                      </small>
                    </strong>
                    <p>
                      Spanning {adminData.stats.statesCount || 1} represented{' '}
                      {adminData.stats.statesCount === 1
                        ? 'state / UT'
                        : 'states & UTs'}
                    </p>
                  </article>

                  <article className="adm-exec-kpi-card">
                    <div className="adm-exec-kpi-head">
                      <span>Matching Engine</span>
                      <span
                        className={`adm-exec-kpi-pill ${
                          adminData.settings.drawGenerated
                            ? 'emerald'
                            : adminData.stats.totalFaculty >= 2
                              ? 'gold'
                              : 'burgundy'
                        }`}
                      >
                        {adminData.settings.drawGenerated
                          ? 'Locked'
                          : adminData.stats.totalFaculty >= 2
                            ? 'Ready'
                            : 'Waiting'}
                      </span>
                    </div>
                    <strong className="adm-exec-kpi-num">
                      {adminData.settings.drawGenerated
                        ? '1-to-1 Sealed'
                        : adminData.stats.totalFaculty >= 2
                          ? 'Ready to Draw'
                          : 'Need ≥ 2'}
                    </strong>
                    <p>Zero self-match cryptographic Hamiltonian cycle</p>
                  </article>
                </section>

                {/* Two-Column Draw Control Center & Recent Roster Feed */}
                <div className="adm-exec-two-col">
                  {/* LEFT: Confidential Draw Control Center */}
                  <section className="adm-exec-panel">
                    <div className="adm-exec-panel-head">
                      <div>
                        <span className="adm-exec-section-kicker">
                          MATCHING ENGINE
                        </span>
                        <h2>Confidential Gift Draw Control</h2>
                      </div>
                    </div>

                    <div className="adm-exec-checklist">
                      <div className="adm-exec-check-item">
                        <span
                          className={`adm-exec-dot ${
                            adminData.stats.totalFaculty >= 2 ? 'ok' : 'warn'
                          }`}
                        />
                        <div>
                          <strong>
                            Minimum Roster Threshold (
                            {adminData.stats.totalFaculty} registered)
                          </strong>
                          <p>
                            Requires at least 2 eligible participants for a
                            complete 1-to-1 gift cycle.
                          </p>
                        </div>
                      </div>

                      <div className="adm-exec-check-item">
                        <span className="adm-exec-dot ok" />
                        <div>
                          <strong>Cross-City Diversity Optimization</strong>
                          <p>
                            Prioritizes pairings across different cities and
                            states while guaranteeing fairness.
                          </p>
                        </div>
                      </div>

                      <div className="adm-exec-check-item">
                        <span className="adm-exec-dot ok" />
                        <div>
                          <strong>Strict Confidentiality Enforcement</strong>
                          <p>
                            Pairings remain exclusively inside Neon Postgres—not
                            exposed to admins or exports.
                          </p>
                        </div>
                      </div>
                    </div>

                    {!adminData.settings.drawGenerated ? (
                      <div className="adm-exec-draw-cta-box">
                        <button
                          type="button"
                          disabled={
                            adminBusy || adminData.stats.totalFaculty < 2
                          }
                          onClick={() => setDrawConfirmOpen(true)}
                          className="ss-home-submit-btn"
                        >
                          Generate &amp; Lock Confidential 1-to-1 Draw
                        </button>

                        <div className="adm-exec-sub-actions">
                          <button
                            type="button"
                            disabled={adminBusy}
                            onClick={() => openCreateParticipantModal()}
                            className="adm-exec-btn-outline"
                          >
                            + Add Participant
                          </button>
                          <button
                            type="button"
                            disabled={adminBusy}
                            onClick={() =>
                              handleAdminAction('load_sample_faculty')
                            }
                            className="adm-exec-btn-outline"
                          >
                            + Load 5 Sample Profiles
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="adm-exec-locked-box">
                        <div>
                          <strong>
                            Secret Santa Draw is Active &amp; Locked
                          </strong>
                          <p>
                            Generated on{' '}
                            {formatShortDate(
                              adminData.settings.drawGeneratedAt
                            )}
                            . Participants can now sign in and unwrap their
                            assigned friend.
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={adminBusy}
                          onClick={() => {
                            setResetConfirmText('');
                            setResetDrawOpen(true);
                          }}
                          className="adm-exec-btn-danger-outline"
                        >
                          Unlock &amp; Reset Draw...
                        </button>
                      </div>
                    )}
                  </section>

                  {/* RIGHT: Recent Roster Snapshot */}
                  <section className="adm-exec-panel">
                    <div className="adm-exec-panel-head">
                      <div>
                        <span className="adm-exec-section-kicker">
                          ROSTER SNAPSHOT
                        </span>
                        <h2>Recent Participants</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('participants')}
                        className="adm-exec-text-btn"
                      >
                        Manage All →
                      </button>
                    </div>

                    {adminData.roster.length === 0 ? (
                      <p className="adm-exec-empty">
                        No participants registered yet.
                      </p>
                    ) : (
                      <div className="adm-exec-recent-list">
                        {adminData.roster.slice(0, 5).map((m) => (
                          <div key={m.id} className="adm-exec-recent-row">
                            <div className="adm-exec-member-cell">
                              <span className="adm-exec-avatar">
                                {getInitials(m.name)}
                              </span>
                              <div>
                                <strong>{m.name}</strong>
                                <span>
                                  {[m.city, m.state]
                                    .filter(Boolean)
                                    .join(', ') || m.email}
                                </span>
                              </div>
                            </div>
                            <span
                              className={`adm-exec-status-badge ${
                                m.hasRevealedFriend ? 'revealed' : 'registered'
                              }`}
                            >
                              {m.hasRevealedFriend ? 'Revealed' : 'Registered'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              </>
            ) : null}

            {/* ==============================================================
                TAB 2: PARTICIPANTS DIRECTORY & MANAGEMENT
               ============================================================== */}
            {activeTab === 'participants' && adminData ? (
              <section className="adm-exec-panel">
                <div className="adm-exec-panel-head">
                  <div>
                    <span className="adm-exec-section-kicker">
                      PARTICIPANT DIRECTORY
                    </span>
                    <h2>
                      Registered Colleagues ({filteredRoster.length} of{' '}
                      {adminData.roster.length})
                    </h2>
                  </div>

                  <div className="adm-exec-toolbar-btns">
                    {!adminData.settings.drawGenerated ? (
                      <button
                        type="button"
                        onClick={openCreateParticipantModal}
                        className="adm-exec-btn-emerald"
                      >
                        + Add Participant
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={handleDownloadRosterCsv}
                      className="adm-exec-btn-outline"
                    >
                      ⬇ Export CSV
                    </button>
                  </div>
                </div>

                {/* Search & Status Filter Bar */}
                <div className="adm-exec-filter-bar">
                  <input
                    type="search"
                    className="ss-home-input adm-exec-search"
                    placeholder="Search by name, email, city, state or department..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />

                  <div className="adm-exec-filter-pills">
                    {(
                      [
                        ['all', 'All'],
                        ['revealed', 'Revealed'],
                        ['pending', 'Yet to Reveal'],
                        ['wishlist', 'With Wishlist'],
                        ['no_wishlist', 'No Wishlist']
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setRosterFilter(key)}
                        className={`adm-exec-filter-pill ${
                          rosterFilter === key ? 'is-active' : ''
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Standardized Data Table */}
                <div className="adm-exec-table-wrap">
                  <table className="adm-exec-table">
                    <thead>
                      <tr>
                        <th>Participant</th>
                        <th>Official Mail ID</th>
                        <th>Location</th>
                        <th>Profile Readiness</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRoster.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="adm-exec-empty-cell">
                            No participants match your current search or filter.
                          </td>
                        </tr>
                      ) : (
                        filteredRoster.map((p) => (
                          <tr key={p.id}>
                            <td>
                              <div className="adm-exec-member-cell">
                                <span className="adm-exec-avatar">
                                  {getInitials(p.name)}
                                </span>
                                <div>
                                  <strong>{p.name}</strong>
                                  <span>
                                    {p.department ||
                                      `Joined ${formatShortDate(p.createdAt)}`}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="adm-exec-mono">
                              <div>{p.email}</div>
                              {p.phone ? (
                                <div
                                  style={{
                                    fontSize: 12,
                                    color: '#52635b',
                                    marginTop: 2
                                  }}
                                >
                                  {p.phone}
                                </div>
                              ) : null}
                            </td>
                            <td>
                              {[p.city, p.state].filter(Boolean).join(', ') ||
                                '—'}
                            </td>
                            <td>
                              <div className="adm-exec-readiness-chips">
                                <span
                                  className={`adm-exec-mini-chip ${
                                    p.hasWishlist ? 'yes' : 'no'
                                  }`}
                                >
                                  {p.hasWishlist ? '✓ Wishlist' : 'No Wishlist'}
                                </span>
                                <span
                                  className={`adm-exec-mini-chip ${
                                    p.hasPhoto ? 'yes' : 'no'
                                  }`}
                                >
                                  {p.hasPhoto ? '✓ Photo' : 'No Photo'}
                                </span>
                              </div>
                            </td>
                            <td>
                              <span
                                className={`adm-exec-status-badge ${
                                  p.hasRevealedFriend
                                    ? 'revealed'
                                    : 'registered'
                                }`}
                              >
                                {p.hasRevealedFriend
                                  ? 'Revealed'
                                  : 'Registered'}
                              </span>
                            </td>
                            <td>
                              <div className="adm-exec-row-actions">
                                <button
                                  type="button"
                                  onClick={() => openEditParticipantModal(p)}
                                  className="adm-exec-row-btn"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPasswordModalMember(p);
                                    setNewMemberPassword('');
                                  }}
                                  className="adm-exec-row-btn"
                                >
                                  Password
                                </button>
                                {!adminData.settings.drawGenerated ? (
                                  <button
                                    type="button"
                                    onClick={() => setDeleteModalMember(p)}
                                    className="adm-exec-row-btn danger"
                                  >
                                    Remove
                                  </button>
                                ) : null}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <p className="adm-exec-privacy-footnote">
                  Confidentiality Notice: Assigned Secret Santa pairings remain
                  encrypted and isolated in Neon Postgres and are never visible
                  in this console or CSV reports.
                </p>
              </section>
            ) : null}

            {/* ==============================================================
                TAB 3: BULK CSV / GOOGLE SHEETS IMPORT
               ============================================================== */}
            {activeTab === 'import' && adminData ? (
              <section className="adm-exec-panel">
                <div className="adm-exec-panel-head">
                  <div>
                    <span className="adm-exec-section-kicker">
                      ROSTER ONBOARDING
                    </span>
                    <h2>Bulk Spreadsheet &amp; CSV Import</h2>
                  </div>

                  <div className="adm-exec-toolbar-btns">
                    <button
                      type="button"
                      onClick={handleDownloadSampleCsv}
                      className="adm-exec-btn-outline"
                    >
                      ⬇ Sample Template (.CSV)
                    </button>
                    {!adminData.settings.drawGenerated ? (
                      <label
                        className="adm-exec-btn-emerald"
                        style={{ cursor: 'pointer' }}
                      >
                        Upload .CSV File
                        <input
                          type="file"
                          accept=".csv,text/csv"
                          onChange={handleCsvFileUpload}
                          style={{ display: 'none' }}
                        />
                      </label>
                    ) : null}
                  </div>
                </div>

                {adminData.settings.drawGenerated ? (
                  <div className="adm-exec-locked-box">
                    <div>
                      <strong>Bulk Import Locked</strong>
                      <p>
                        The Secret Santa 1-to-1 draw has already been locked.
                        Bulk imports are disabled so existing pairings remain
                        intact.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="form-stack">
                    <div className="ss-home-field">
                      <label htmlFor="adm-csv-paste">
                        PASTE FROM GOOGLE SHEETS, EXCEL OR CSV
                        <span className="field-note">
                          Include a header row containing at least{' '}
                          <strong>Name</strong> and <strong>Email</strong>{' '}
                          (optional: City, State, Department, Delivery Address,
                          Wishlist). Imported accounts receive temporary
                          password <code>SecretSanta@2026</code>.
                        </span>
                      </label>
                      <textarea
                        id="adm-csv-paste"
                        rows={6}
                        className="ss-home-input adm-exec-mono"
                        placeholder={`Name,Email,City,State,Department,Delivery Address,Wishlist\nDr. Kavya Shah,kavya@example.org,Ahmedabad,Gujarat,CS,"14 Navrangpura, Ahmedabad 380009","Books, artisanal tea"`}
                        value={csvImportText}
                        onChange={(e) => setCsvImportText(e.target.value)}
                      />
                    </div>

                    {csvPreview.rows.length > 0 ? (
                      <div className="adm-exec-preview-box">
                        <div className="adm-exec-preview-head">
                          <strong>
                            Import Preview ({csvPreview.rows.length} row
                            {csvPreview.rows.length === 1 ? '' : 's'} detected)
                          </strong>
                          <span>
                            {csvPreview.rows.filter((r) => r.valid).length}{' '}
                            valid ·{' '}
                            {csvPreview.rows.filter((r) => !r.valid).length}{' '}
                            invalid/duplicate
                          </span>
                        </div>
                        <div className="adm-exec-table-wrap">
                          <table className="adm-exec-table">
                            <thead>
                              <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Location</th>
                                <th>Validation</th>
                              </tr>
                            </thead>
                            <tbody>
                              {csvPreview.rows.slice(0, 8).map((r, i) => (
                                <tr key={i}>
                                  <td>{r.name || '—'}</td>
                                  <td className="adm-exec-mono">
                                    {r.email || '—'}
                                  </td>
                                  <td>
                                    {[r.city, r.state]
                                      .filter(Boolean)
                                      .join(', ') || '—'}
                                  </td>
                                  <td>
                                    <span
                                      className={`adm-exec-mini-chip ${
                                        r.valid ? 'yes' : 'no'
                                      }`}
                                    >
                                      {r.valid ? '✓ Ready' : '✕ Skip'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : null}

                    <div className="adm-exec-toolbar-btns">
                      <button
                        type="button"
                        disabled={adminBusy || !csvImportText.trim()}
                        onClick={() =>
                          handleAdminAction(
                            'import_roster',
                            { csvText: csvImportText },
                            () => {
                              setCsvImportText('');
                              setActiveTab('participants');
                            }
                          )
                        }
                        className="ss-home-submit-btn"
                        style={{ width: 'auto' }}
                      >
                        {adminBusy
                          ? 'Importing Roster...'
                          : 'Commit Participant Import'}
                      </button>

                      {csvImportText ? (
                        <button
                          type="button"
                          onClick={() => setCsvImportText('')}
                          className="adm-exec-btn-outline"
                        >
                          Clear
                        </button>
                      ) : null}
                    </div>
                  </div>
                )}
              </section>
            ) : null}

            {/* ==============================================================
                TAB 4: EVENT SETTINGS & PARTICIPANT WELCOME PREVIEW
               ============================================================== */}
            {activeTab === 'settings' ? (
              <div className="adm-exec-two-col">
                <section className="adm-exec-panel">
                  <div className="adm-exec-panel-head">
                    <div>
                      <span className="adm-exec-section-kicker">
                        EXPERIENCE CONFIGURATION
                      </span>
                      <h2>Welcome Message &amp; Access Controls</h2>
                    </div>
                  </div>

                  <div className="form-stack">
                    <div className="ss-home-field">
                      <label htmlFor="adm-wtitle">WELCOME BANNER TITLE</label>
                      <input
                        id="adm-wtitle"
                        className="ss-home-input"
                        type="text"
                        value={adminSettingsForm.welcomeTitle}
                        onChange={(e) =>
                          setAdminSettingsForm({
                            ...adminSettingsForm,
                            welcomeTitle: e.target.value
                          })
                        }
                      />
                    </div>

                    <div className="ss-home-field">
                      <label htmlFor="adm-wmsg">
                        PARTICIPANT DASHBOARD WELCOME MESSAGE
                      </label>
                      <textarea
                        id="adm-wmsg"
                        className="ss-home-input"
                        rows={3}
                        value={adminSettingsForm.welcomeMessage}
                        onChange={(e) =>
                          setAdminSettingsForm({
                            ...adminSettingsForm,
                            welcomeMessage: e.target.value
                          })
                        }
                      />
                    </div>

                    <div className="ss-home-field">
                      <label htmlFor="adm-bnote">
                        WISHLIST &amp; GIFT GUIDANCE NOTE
                      </label>
                      <textarea
                        id="adm-bnote"
                        className="ss-home-input"
                        rows={2}
                        value={adminSettingsForm.budgetNote}
                        onChange={(e) =>
                          setAdminSettingsForm({
                            ...adminSettingsForm,
                            budgetNote: e.target.value
                          })
                        }
                      />
                    </div>

                    <label className="adm-exec-switch-card">
                      <input
                        type="checkbox"
                        checked={adminSettingsForm.registrationOpen}
                        onChange={(e) =>
                          setAdminSettingsForm({
                            ...adminSettingsForm,
                            registrationOpen: e.target.checked
                          })
                        }
                      />
                      <div>
                        <strong>Allow New Public Registrations</strong>
                        <span>
                          When enabled, colleagues can self-register on the Home
                          page.
                        </span>
                      </div>
                    </label>

                    <button
                      type="button"
                      disabled={adminBusy}
                      onClick={() =>
                        handleAdminAction('update_settings', {
                          settings: adminSettingsForm
                        })
                      }
                      className="ss-home-submit-btn"
                    >
                      {adminBusy
                        ? 'Saving Configuration...'
                        : 'Save Welcome Message & Settings'}
                    </button>
                  </div>
                </section>

                {/* Live Participant Preview */}
                <section className="adm-exec-panel">
                  <div className="adm-exec-panel-head">
                    <div>
                      <span className="adm-exec-section-kicker">
                        LIVE PREVIEW
                      </span>
                      <h2>Participant Dashboard Appearance</h2>
                    </div>
                  </div>

                  <div className="adm-exec-live-preview">
                    <span className="adm-exec-preview-tag">
                      {adminSettingsForm.welcomeTitle ||
                        'Welcome to Secret Santa 2026'}
                    </span>
                    <h3>Welcome back, Alex</h3>
                    <p>
                      {adminSettingsForm.welcomeMessage ||
                        'Your festive surprise awaits.'}
                    </p>
                  </div>

                  <div className="adm-exec-note-preview">
                    <strong>Wishlist Helper Text Shown on Forms</strong>
                    <p>{adminSettingsForm.budgetNote || '—'}</p>
                  </div>
                </section>
              </div>
            ) : null}
          </div>
        )}
      </main>

      {/* ====================================================================
          CONTAINED EXECUTIVE FOOTER
         ==================================================================== */}
      <footer className="lux-ftr-outer">
        <div className="lux-ftr-card">
          <div className="lux-ftr-gold-top" aria-hidden="true" />
          <div className="lux-ftr-bottom">
            <span>
              Secret Santa 2026 → 2027 · Executive Organizer Administration ·
              Confidential Neon Postgres Engine
            </span>
            <Link
              href="/"
              className="lux-ftr-top-btn"
              style={{ textDecoration: 'none' }}
            >
              Open Public Celebration ↗
            </Link>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          MODAL 1: CREATE OR EDIT PARTICIPANT
         ==================================================================== */}
      {memberModalMode ? (
        <div className="adm-exec-modal-backdrop" role="dialog" aria-modal="true">
          <div className="adm-exec-modal">
            <div className="adm-exec-modal-head">
              <h3>
                {memberModalMode === 'create'
                  ? 'Add New Participant'
                  : 'Edit Participant Profile'}
              </h3>
              <button
                type="button"
                onClick={() => setMemberModalMode(null)}
                className="adm-exec-modal-close"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveParticipantModal} className="form-stack">
              <div className="form-two-col">
                <div className="ss-home-field">
                  <label htmlFor="m-name">
                    FULL NAME <span className="req">*</span>
                  </label>
                  <input
                    id="m-name"
                    type="text"
                    required
                    className="ss-home-input"
                    value={memberForm.name}
                    onChange={(e) =>
                      setMemberForm({ ...memberForm, name: e.target.value })
                    }
                  />
                </div>

                <div className="ss-home-field">
                  <label htmlFor="m-dept">DEPARTMENT</label>
                  <input
                    id="m-dept"
                    type="text"
                    className="ss-home-input"
                    placeholder="e.g., Computer Science"
                    value={memberForm.department}
                    onChange={(e) =>
                      setMemberForm({
                        ...memberForm,
                        department: e.target.value
                      })
                    }
                  />
                </div>
              </div>

              {memberModalMode === 'create' ? (
                <div className="form-two-col">
                  <div className="ss-home-field">
                    <label htmlFor="m-email">
                      OFFICIAL MAIL ID <span className="req">*</span>
                    </label>
                    <input
                      id="m-email"
                      type="email"
                      required
                      className="ss-home-input"
                      placeholder="colleague@example.org"
                      value={memberForm.email}
                      onChange={(e) =>
                        setMemberForm({ ...memberForm, email: e.target.value })
                      }
                    />
                  </div>

                  <div className="ss-home-field">
                    <label htmlFor="m-pass">TEMPORARY PASSWORD</label>
                    <input
                      id="m-pass"
                      type="text"
                      className="ss-home-input"
                      placeholder="Default: SecretSanta@2026"
                      value={memberForm.password}
                      onChange={(e) =>
                        setMemberForm({
                          ...memberForm,
                          password: e.target.value
                        })
                      }
                    />
                  </div>
                </div>
              ) : null}

              <div className="form-two-col">
                <div className="ss-home-field">
                  <label htmlFor="m-city">CITY</label>
                  <input
                    id="m-city"
                    type="text"
                    className="ss-home-input"
                    value={memberForm.city}
                    onChange={(e) =>
                      setMemberForm({ ...memberForm, city: e.target.value })
                    }
                  />
                </div>

                <div className="ss-home-field">
                  <label htmlFor="m-state">STATE</label>
                  <input
                    id="m-state"
                    type="text"
                    className="ss-home-input"
                    value={memberForm.state}
                    onChange={(e) =>
                      setMemberForm({ ...memberForm, state: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="ss-home-field">
                <label htmlFor="m-addr">
                  DELIVERY ADDRESS <span className="req">*</span>
                </label>
                <textarea
                  id="m-addr"
                  rows={2}
                  required
                  className="ss-home-input"
                  value={memberForm.deliveryAddress}
                  onChange={(e) =>
                    setMemberForm({
                      ...memberForm,
                      deliveryAddress: e.target.value
                    })
                  }
                />
              </div>

              <div className="ss-home-field">
                <label htmlFor="m-wish">WISHLIST / GIFT PREFERENCES</label>
                <textarea
                  id="m-wish"
                  rows={2}
                  className="ss-home-input"
                  value={memberForm.wishlist}
                  onChange={(e) =>
                    setMemberForm({ ...memberForm, wishlist: e.target.value })
                  }
                />
              </div>

              <div className="adm-exec-modal-actions">
                <button
                  type="button"
                  onClick={() => setMemberModalMode(null)}
                  className="adm-exec-btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adminBusy}
                  className="adm-exec-btn-emerald"
                >
                  {adminBusy
                    ? 'Saving...'
                    : memberModalMode === 'create'
                      ? 'Add Participant'
                      : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* ====================================================================
          MODAL 2: RESET PARTICIPANT PASSWORD
         ==================================================================== */}
      {passwordModalMember ? (
        <div className="adm-exec-modal-backdrop" role="dialog" aria-modal="true">
          <div className="adm-exec-modal is-compact">
            <div className="adm-exec-modal-head">
              <h3>Reset Member Password</h3>
              <button
                type="button"
                onClick={() => setPasswordModalMember(null)}
                className="adm-exec-modal-close"
              >
                ✕
              </button>
            </div>
            <p className="adm-exec-modal-desc">
              Set a new password for <strong>{passwordModalMember.name}</strong>{' '}
              ({passwordModalMember.email}).
            </p>
            <div className="ss-home-field">
              <label htmlFor="m-newpass">NEW PASSWORD (MIN 6 CHARS)</label>
              <input
                id="m-newpass"
                type="text"
                minLength={6}
                placeholder="Enter new temporary password"
                className="ss-home-input"
                value={newMemberPassword}
                onChange={(e) => setNewMemberPassword(e.target.value)}
              />
            </div>
            <div className="adm-exec-modal-actions">
              <button
                type="button"
                onClick={() => setPasswordModalMember(null)}
                className="adm-exec-btn-outline"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={adminBusy || newMemberPassword.trim().length < 6}
                onClick={() =>
                  handleAdminAction(
                    'reset_participant_password',
                    {
                      id: passwordModalMember.id,
                      newPassword: newMemberPassword.trim()
                    },
                    () => setPasswordModalMember(null)
                  )
                }
                className="adm-exec-btn-emerald"
              >
                Update Password
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ====================================================================
          MODAL 3: REMOVE PARTICIPANT CONFIRMATION
         ==================================================================== */}
      {deleteModalMember ? (
        <div className="adm-exec-modal-backdrop" role="dialog" aria-modal="true">
          <div className="adm-exec-modal is-compact">
            <div className="adm-exec-modal-head">
              <h3>Remove Participant</h3>
              <button
                type="button"
                onClick={() => setDeleteModalMember(null)}
                className="adm-exec-modal-close"
              >
                ✕
              </button>
            </div>
            <p className="adm-exec-modal-desc">
              Remove <strong>{deleteModalMember.name}</strong> (
              {deleteModalMember.email}) from the Secret Santa roster?
            </p>
            <div className="adm-exec-modal-actions">
              <button
                type="button"
                onClick={() => setDeleteModalMember(null)}
                className="adm-exec-btn-outline"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={adminBusy}
                onClick={() =>
                  handleAdminAction(
                    'delete_participant',
                    { id: deleteModalMember.id },
                    () => setDeleteModalMember(null)
                  )
                }
                className="adm-exec-btn-danger"
              >
                Remove Participant
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ====================================================================
          MODAL 4: GENERATE & LOCK CONFIDENTIAL DRAW CONFIRMATION
         ==================================================================== */}
      {drawConfirmOpen && adminData ? (
        <div className="adm-exec-modal-backdrop" role="dialog" aria-modal="true">
          <div className="adm-exec-modal is-compact">
            <div className="adm-exec-modal-head">
              <h3>Generate &amp; Lock 1-to-1 Draw</h3>
              <button
                type="button"
                onClick={() => setDrawConfirmOpen(false)}
                className="adm-exec-modal-close"
              >
                ✕
              </button>
            </div>
            <p className="adm-exec-modal-desc">
              This will generate a permanent, cryptographically randomized
              1-to-1 Secret Santa draw across all{' '}
              <strong>{adminData.stats.totalFaculty} participants</strong> with
              zero self-matches and cross-city preference.
            </p>
            <div className="adm-exec-modal-actions">
              <button
                type="button"
                onClick={() => setDrawConfirmOpen(false)}
                className="adm-exec-btn-outline"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={adminBusy}
                onClick={() =>
                  handleAdminAction('generate_draw', undefined, () =>
                    setDrawConfirmOpen(false)
                  )
                }
                className="adm-exec-btn-emerald"
              >
                {adminBusy ? 'Generating Draw...' : 'Confirm & Lock Draw'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ====================================================================
          MODAL 5: PROTECTED UNLOCK & RESET DRAW SAFEGUARD
         ==================================================================== */}
      {resetDrawOpen ? (
        <div className="adm-exec-modal-backdrop" role="dialog" aria-modal="true">
          <div className="adm-exec-modal is-compact">
            <div className="adm-exec-modal-head">
              <h3>Unlock &amp; Clear Current Draw</h3>
              <button
                type="button"
                onClick={() => setResetDrawOpen(false)}
                className="adm-exec-modal-close"
              >
                ✕
              </button>
            </div>
            <p className="adm-exec-modal-desc">
              Unlocking will clear all current Secret Santa assignments and
              reset participant reveal flags so you can modify the roster and
              run a fresh draw. Type <strong>RESET</strong> below to confirm:
            </p>
            <div className="ss-home-field">
              <input
                type="text"
                placeholder="Type RESET in uppercase"
                className="ss-home-input"
                value={resetConfirmText}
                onChange={(e) => setResetConfirmText(e.target.value)}
              />
            </div>
            <div className="adm-exec-modal-actions">
              <button
                type="button"
                onClick={() => setResetDrawOpen(false)}
                className="adm-exec-btn-outline"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={adminBusy || resetConfirmText.trim() !== 'RESET'}
                onClick={() =>
                  handleAdminAction(
                    'reset_draw',
                    { confirmCode: resetConfirmText.trim() },
                    () => setResetDrawOpen(false)
                  )
                }
                className="adm-exec-btn-danger"
              >
                Unlock &amp; Reset Draw
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {toastText ? (
        <div id="toast" role="status">
          {toastText}
        </div>
      ) : null}
    </div>
  );
}
