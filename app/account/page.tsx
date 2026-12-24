"use client";

import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { refreshFrame } from "../components/AppFrame";

export default function AccountPage() {
  const { data: session } = useSession();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [email, setEmail] = useState("");
  const [emailDigest, setEmailDigest] = useState(false);

  const [hasPassword, setHasPassword] = useState(false);
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [passwordNote, setPasswordNote] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/account")
      .then((r) => r.json())
      .then((data) => {
        setEmailDigest(!!data.emailDigest);
        setHasPassword(!!data.hasPassword);
        const a = data.account;
        if (!a) return;
        const parts = (a.fullName || "").split(" ").filter(Boolean);
        setFirstName(parts[0] || "");
        setLastName(parts.slice(1).join(" ") || "");
        setAddress(a.address || "");
        setCity(a.location || "");
        setPhone(a.phone || "");
        setLinkedinUrl(a.linkedinUrl || "");
        setEmail(a.email || "");
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave() {
    const empty = [firstName, lastName, address, city, phone, email, linkedinUrl].some((v) => !v.trim());
    if (empty) {
      setError("Please fill in every field. They all go on your resume.");
      return;
    }
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, address, city, phone, email, linkedinUrl, emailDigest }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Something went wrong saving that.");
        return;
      }
      setSaved(true);
      refreshFrame();
      window.location.reload();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordNote("Saving...");
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current, password }),
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (!res?.ok) return setPasswordNote(data?.error || "Couldn't save that. Please try again.");
    setHasPassword(true);
    setCurrent("");
    setPassword("");
    setPasswordNote("Password saved.");
  }

  async function deleteAccount() {
    if (window.prompt("This deletes your account, resume, searches, answers and jobs for good. Type DELETE to confirm.")?.trim().toUpperCase() !== "DELETE") return;
    const res = await fetch("/api/account", { method: "DELETE" }).catch(() => null);
    if (res?.ok) signOut({ callbackUrl: "/" });
    else setError("Couldn't delete your account. Please try again.");
  }

  return (
    <div>
      <div className="jb-page-head">
        <h1>Your Profile</h1>
        <p>
          These details go at the top of every resume and cover letter MyJoby writes, so employers can reach you.
          All fields are required. This is separate from the account you log in with
          {session?.user?.email ? <> ({session.user.email})</> : null}.
        </p>
      </div>

      <div className="jb-panel">
        {loading ? (
          <div className="jb-muted">Loading...</div>
        ) : (
          <>
            {error && <div className="jb-error">{error}</div>}
            {saved && <div className="jb-notice">Saved.</div>}

            <div className="jb-form-grid">
              <div className="jb-field">
                <label htmlFor="firstName">First name <span className="jb-req">*</span></label>
                <input id="firstName" required type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div className="jb-field">
                <label htmlFor="lastName">Last name <span className="jb-req">*</span></label>
                <input id="lastName" required type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>

              <div className="jb-field full">
                <label htmlFor="address">Address <span className="jb-req">*</span></label>
                <input
                  id="address" required
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address"
                />
              </div>

              <div className="jb-field">
                <label htmlFor="city">City <span className="jb-req">*</span></label>
                <input id="city" required type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Scarborough" />
              </div>
              <div className="jb-field">
                <label htmlFor="phone">Phone number <span className="jb-req">*</span></label>
                <input id="phone" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>

              <div className="jb-field">
                <label htmlFor="email">Email address <span className="jb-req">*</span></label>
                <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="The email employers should reply to" />
                <div className="jb-hint">Goes on your resume. It can be different from your login.</div>
              </div>
              <div className="jb-field">
                <label htmlFor="linkedinUrl">LinkedIn profile <span className="jb-req">*</span></label>
                <input
                  id="linkedinUrl" required
                  type="text"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="linkedin.com/in/yourname"
                />
              </div>
            </div>

            <div className="jb-field full" style={{ marginTop: 14 }}>
              <label className="jb-switch">
                <input type="checkbox" checked={emailDigest} onChange={(e) => setEmailDigest(e.target.checked)} />
                <i />
                Email me a morning summary: new matches, jobs waiting to apply, follow-ups due
              </label>
              <div className="jb-hint">Sent to the email address above after the nightly search.</div>
            </div>

            <div className="jb-actions">
              <button className="jb-btn jb-btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save profile"}
              </button>
            </div>
          </>
        )}
      </div>

      {!loading && (
        <form className="jb-panel" onSubmit={savePassword}>
          <h2 className="jb-panel-title">{hasPassword ? "Change your password" : "Set a password"}</h2>
          <p className="jb-panel-sub">
            {hasPassword
              ? "Use it to log in with your email. Google login works either way."
              : "You log in with Google. Add a password if you'd also like to log in with your email."}
          </p>
          <input type="hidden" name="username" autoComplete="username" value={session?.user?.email ?? ""} readOnly />
          <div className="jb-form-grid">
            {hasPassword && (
              <div className="jb-field">
                <label htmlFor="currentPassword">Current password</label>
                <input id="currentPassword" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
              </div>
            )}
            <div className="jb-field">
              <label htmlFor="newPassword">New password</label>
              <input id="newPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={200} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
            </div>
          </div>
          <div className="jb-actions">
            <button className="jb-btn jb-btn-primary">Save password</button>
            <span role="status">{passwordNote}</span>
          </div>
        </form>
      )}

      <div className="jb-panel">
        <h2 className="jb-panel-title">Delete my account</h2>
        <p className="jb-panel-sub">Removes your account and everything stored with it, right away. This can&apos;t be undone.</p>
        <button className="jb-btn jb-btn-outline jb-btn-danger" onClick={deleteAccount}>
          Delete my account
        </button>
      </div>
    </div>
  );
}
