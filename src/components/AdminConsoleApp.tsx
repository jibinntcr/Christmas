'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { SecretSantaGiftLogo } from '@/components/ChristmasConnectApp';

interface EventSettingsData {
  welcomeTitle: string;
  welcomeMessage: string;
  budgetNote: string;
  registrationOpen: boolean;
  drawGenerated: boolean;
  drawGeneratedAt: string | null;
}

interface AdminData {
  stats: {
    totalFaculty: number;
    revealedCount: number;
    statesCount: number;
  };
  settings: EventSettingsData;
  roster: Array<{
    id: string;
    name: string;
    email: string;
    city: string;
    state: string;
    department: string;
    hasPhoto: boolean;
    hasWishlist: boolean;
    hasRevealedFriend: boolean;
    createdAt: string;
  }>;
}

export function AdminConsoleApp({
  initiallyAuthenticated
}: {
  initiallyAuthenticated: boolean;
}) {
  const [isAuthed, setIsAuthed] = useState(initiallyAuthenticated);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [adminData, setAdminData] = useState<AdminData | null>(null);
  const [adminSettingsForm, setAdminSettingsForm] = useState({
    welcomeTitle: 'Welcome to Secret Santa 2026',
    welcomeMessage:
      'Unwrap your Secret Santa match, explore a quick festive game if you like, and keep your delivery address and gift preferences up to date in My Profile.',
    budgetNote:
      'Note: Gifts other than wishlist may also be selected by the respective Secret Santa.',
    registrationOpen: true
  });
  const [csvImportText, setCsvImportText] = useState('');
  const [adminBusy, setAdminBusy] = useState(false);

  const [toastText, setToastText] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastText(null), 3200);
  }, []);

  const loadAdminOverview = useCallback(async () => {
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
      // ignore
    }
  }, []);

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
        notify('Signed in to Organizer Console.');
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
    extra?: Record<string, unknown>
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
        notify(data.error || 'Action failed.');
      } else {
        notify(data.message || 'Done!');
        if (action === 'import_roster') setCsvImportText('');
        await loadAdminOverview();
      }
    } finally {
      setAdminBusy(false);
    }
  };

  const handleCsvFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvImportText(text);
    e.target.value = '';
  };

  const handleDownloadCsv = () => {
    if (!adminData) return;
    const esc = (s: string) =>
      /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    const csv =
      'Name,Email ID,City,State,Department,Photo Uploaded,Wishlist Added,Status\n' +
      adminData.roster
        .map((p) =>
          [
            p.name,
            p.email,
            p.city || '-',
            p.state || '-',
            p.department || '-',
            p.hasPhoto ? 'Yes' : 'No',
            p.hasWishlist ? 'Yes' : 'No',
            p.hasRevealedFriend ? 'Revealed' : 'Registered'
          ]
            .map(esc)
            .join(',')
        )
        .join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Secret-Santa-2026-Roster.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="topbar-wrap">
        <header>
          <Link href="/" className="brand" aria-label="Go to Secret Santa 2026 Home">
            <SecretSantaGiftLogo />
            <div className="wordmark-row">
              <span className="wordmark">Secret Santa</span>
              <span className="year-pill">Admin</span>
            </div>
          </Link>

          <div className="nav-3d-dock">
            <Link
              href="/"
              className="nav-3d-item"
              style={{ textDecoration: 'none' }}
            >
              ← Public Site
            </Link>
            {isAuthed ? (
              <button
                type="button"
                onClick={handleAdminLogout}
                className="nav-3d-item logout-3d"
              >
                Sign out
              </button>
            ) : null}
          </div>
        </header>
      </div>

      <main>
        {!isAuthed ? (
          <section
            className="card"
            style={{ maxWidth: 460, margin: '48px auto 0' }}
          >
            <span className="small-title">Restricted Access</span>
            <h2>Organizer Login</h2>
            <p>Sign in to manage Secret Santa 2026 settings, roster, and draw.</p>

            {loginError ? (
              <div className="alert-error" role="alert">
                {loginError}
              </div>
            ) : null}

            <form onSubmit={handleAdminLogin} className="form-stack">
              <div className="field-card">
                <label htmlFor="adm-username">
                  ADMIN USERNAME <span className="req">*</span>
                </label>
                <input
                  id="adm-username"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="field-input"
                />
              </div>

              <div className="field-card">
                <label htmlFor="adm-password">
                  PASSWORD <span className="req">*</span>
                </label>
                <input
                  id="adm-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field-input"
                />
              </div>

              <button type="submit" disabled={loginBusy} className="primary full">
                {loginBusy ? 'Signing In...' : 'Sign In to Organizer Console'}
              </button>
            </form>
          </section>
        ) : (
          <section className="card" style={{ marginTop: 18 }}>
            <div className="heading-row">
              <div>
                <span className="small-title">
                  Organizer Console · Secret Santa 2026
                </span>
                <h2>Roster, Welcome Message &amp; Confidential Draw</h2>
              </div>
              <span className="badge">
                {adminData?.settings.drawGenerated
                  ? '🔒 Secret Santa Draw Locked'
                  : '✓ Registration Open'}
              </span>
            </div>

            {/* Welcome Message Editor */}
            <div
              className="field-card"
              style={{
                marginTop: 16,
                background: '#fffdf7',
                borderColor: '#e6cb86'
              }}
            >
              <strong style={{ color: 'var(--midnight)', fontSize: 15.5 }}>
                ✨ Custom Welcome Message (Shown to participants upon login)
              </strong>
              <div className="form-stack" style={{ marginTop: 12 }}>
                <div>
                  <label htmlFor="adm-wtitle">Welcome Eyebrow / Title</label>
                  <input
                    id="adm-wtitle"
                    className="field-input"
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
                <div>
                  <label htmlFor="adm-wmsg">Welcome Message</label>
                  <textarea
                    id="adm-wmsg"
                    className="field-input"
                    rows={2}
                    value={adminSettingsForm.welcomeMessage}
                    onChange={(e) =>
                      setAdminSettingsForm({
                        ...adminSettingsForm,
                        welcomeMessage: e.target.value
                      })
                    }
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12
                  }}
                >
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      margin: 0
                    }}
                  >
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
                    Allow new participant registrations
                  </label>
                  <button
                    type="button"
                    disabled={adminBusy}
                    onClick={() =>
                      handleAdminAction('update_settings', {
                        settings: adminSettingsForm
                      })
                    }
                    className="primary"
                  >
                    Save Welcome Message &amp; Settings
                  </button>
                </div>
              </div>
            </div>

            {/* Bulk CSV / Paste Import */}
            {!adminData?.settings.drawGenerated ? (
              <div className="field-card" style={{ marginTop: 16 }}>
                <div className="heading-row" style={{ marginBottom: 8 }}>
                  <strong style={{ color: 'var(--midnight)', fontSize: 15.5 }}>
                    📋 Bulk Participant Roster Import (CSV or Spreadsheet Paste)
                  </strong>
                  <label className="secondary" style={{ cursor: 'pointer' }}>
                    Upload .CSV File
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleCsvFileUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
                <textarea
                  rows={3}
                  className="field-input"
                  placeholder={`Name,Email,City,State,Delivery Address,Wishlist\nProf. Kavya Shah,kavya@example.org,Ahmedabad,Gujarat,"14 Navrangpura, Ahmedabad 380009","Books, artisanal tea"`}
                  value={csvImportText}
                  onChange={(e) => setCsvImportText(e.target.value)}
                />
                <div style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    disabled={adminBusy || !csvImportText.trim()}
                    onClick={() =>
                      handleAdminAction('import_roster', {
                        csvText: csvImportText
                      })
                    }
                    className="secondary"
                  >
                    Import Participant Rows
                  </button>
                </div>
              </div>
            ) : null}

            {adminData ? (
              <>
                <div className="stats">
                  <div className="stat">
                    <strong>{adminData.stats.totalFaculty}</strong>
                    <small>Registered Participants</small>
                  </div>
                  <div className="stat">
                    <strong>{adminData.stats.revealedCount}</strong>
                    <small>Friends Revealed</small>
                  </div>
                  <div className="stat">
                    <strong>{adminData.stats.statesCount}</strong>
                    <small>States / UTs</small>
                  </div>
                </div>

                <div className="progress">
                  <div
                    style={{
                      width: `${
                        adminData.stats.totalFaculty > 0
                          ? (adminData.stats.revealedCount /
                              adminData.stats.totalFaculty) *
                            100
                          : 0
                      }%`
                    }}
                  />
                </div>

                <div className="admin-actions">
                  {!adminData.settings.drawGenerated ? (
                    <>
                      <button
                        type="button"
                        disabled={adminBusy}
                        onClick={() => {
                          if (
                            window.confirm(
                              'Generate and permanently lock the 1-to-1 Secret Santa 2026 draw for all registered participants?'
                            )
                          ) {
                            handleAdminAction('generate_draw');
                          }
                        }}
                        className="primary"
                      >
                        🎁 Generate &amp; Lock Secret Santa Draw
                      </button>
                      <button
                        type="button"
                        disabled={adminBusy}
                        onClick={() => handleAdminAction('load_sample_faculty')}
                        className="secondary"
                      >
                        + Load 5 Sample Colleagues (For Testing)
                      </button>
                    </>
                  ) : null}

                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="secondary"
                  >
                    ⬇ Download Roster CSV
                  </button>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Mail ID</th>
                        <th>City / State</th>
                        <th>Photo</th>
                        <th>Wishlist</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminData.roster.map((p) => (
                        <tr key={p.id}>
                          <td>{p.name}</td>
                          <td>{p.email}</td>
                          <td>
                            {[p.city, p.state].filter(Boolean).join(', ') || '—'}
                          </td>
                          <td>{p.hasPhoto ? '✓ Uploaded' : '—'}</td>
                          <td>{p.hasWishlist ? '✓ Added' : '—'}</td>
                          <td>
                            <span
                              className={`status ${
                                p.hasRevealedFriend ? 'done' : ''
                              }`}
                            >
                              {p.hasRevealedFriend ? 'Revealed' : 'Registered'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p style={{ fontSize: 13.5, marginTop: 12, marginBottom: 0 }}>
                  Individual Secret Santa pairings remain strictly confidential in
                  MongoDB and are never exposed in this console or CSV exports.
                </p>
              </>
            ) : null}
          </section>
        )}
      </main>

      {toastText ? (
        <div id="toast" role="status">
          {toastText}
        </div>
      ) : null}
    </>
  );
}
