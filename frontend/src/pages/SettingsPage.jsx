import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Settings,
  User,
  Building2,
  Bell,
  Lock,
  LogOut,
  Eye,
  EyeOff,
  Save,
  Menu,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { updateProfile, changePassword } from "../services/authService";
import { getInitials } from "../utils/formatters";
import "../App.css";
import "./LandingPage.css";

function SettingsPage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const displayName = user?.name || "User";
  const userInitials = getInitials(displayName);
  const workspaceName = user?.businessName || "My Workspace";
  const workspaceInitials = getInitials(workspaceName);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    businessName: user?.businessName || "",
    currency: user?.currency || "INR",
    invoicePrefix: user?.invoicePrefix || "INV",
    defaultDueDays: user?.defaultDueDays ?? 30,
  });

  const [notifications, setNotifications] = useState({
    overdueAlerts: user?.notifications?.overdueAlerts ?? true,
    weeklySummary: user?.notifications?.weeklySummary ?? true,
    paymentReceived: user?.notifications?.paymentReceived ?? true,
  });

  const [profileStatus, setProfileStatus] = useState({ type: "", message: "" });
  const [profileSaving, setProfileSaving] = useState(false);

  const [notifStatus, setNotifStatus] = useState({ type: "", message: "" });
  const [notifSaving, setNotifSaving] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState({ type: "", message: "" });
  const [passwordSaving, setPasswordSaving] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
    if (profileStatus.message) setProfileStatus({ type: "", message: "" });
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setProfileStatus({ type: "", message: "" });

    const trimmedName = profileForm.name.trim();
    const cleanedPrefix = profileForm.invoicePrefix.trim().toUpperCase();
    const parsedDays = Number(profileForm.defaultDueDays);

    if (trimmedName.length < 2) {
      setProfileStatus({
        type: "error",
        message: "Full name must be at least 2 characters.",
      });
      return;
    }
    if (!cleanedPrefix || !/^[A-Z0-9_-]{1,12}$/.test(cleanedPrefix)) {
      setProfileStatus({
        type: "error",
        message:
          "Invoice prefix must be 1–12 characters (letters, numbers, hyphen, or underscore).",
      });
      return;
    }
    if (!Number.isInteger(parsedDays) || parsedDays < 0 || parsedDays > 365) {
      setProfileStatus({
        type: "error",
        message: "Default due days must be a whole number between 0 and 365.",
      });
      return;
    }

    setProfileSaving(true);
    try {
      const response = await updateProfile({
        name: trimmedName,
        phone: profileForm.phone.trim(),
        businessName: profileForm.businessName.trim(),
        currency: profileForm.currency,
        invoicePrefix: cleanedPrefix,
        defaultDueDays: parsedDays,
      });
      if (response?.user) {
        updateUser(response.user);
      }
      setProfileStatus({
        type: "success",
        message: response?.message || "Settings saved successfully.",
      });
    } catch (err) {
      setProfileStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to save settings.",
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleToggleNotification = (key) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
    if (notifStatus.message) setNotifStatus({ type: "", message: "" });
  };

  const handleSaveNotifications = async () => {
    setNotifSaving(true);
    setNotifStatus({ type: "", message: "" });
    try {
      const response = await updateProfile({ notifications });
      if (response?.user) {
        updateUser(response.user);
      }
      setNotifStatus({
        type: "success",
        message: "Notification preferences saved.",
      });
    } catch (err) {
      setNotifStatus({
        type: "error",
        message:
          err.response?.data?.message || "Failed to save notification preferences.",
      });
    } finally {
      setNotifSaving(false);
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    if (passwordStatus.message) setPasswordStatus({ type: "", message: "" });
  };

  const handleUpdatePassword = async (event) => {
    event.preventDefault();
    setPasswordStatus({ type: "", message: "" });

    if (!passwordForm.currentPassword) {
      setPasswordStatus({
        type: "error",
        message: "Please enter your current password.",
      });
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      setPasswordStatus({
        type: "error",
        message: "New password must be at least 8 characters.",
      });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPasswordStatus({
        type: "error",
        message: "New passwords do not match.",
      });
      return;
    }

    setPasswordSaving(true);
    try {
      const response = await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
      setPasswordStatus({
        type: "success",
        message: response?.message || "Password updated successfully.",
      });
    } catch (err) {
      setPasswordStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to update password.",
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <Link to="/" className="brand" style={{ textDecoration: "none", color: "inherit" }}>
          <div className="brand-icon">
            <FileText size={22} />
          </div>
          <span>
            InvoicePilot<span className="brand-dot">.</span>
          </span>
        </Link>

        <div className="workspace">
          <div className="workspace-avatar">{workspaceInitials}</div>
          <div>
            <strong>{workspaceName}</strong>
            <small>Business account</small>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav className="nav-menu" aria-label="Workspace navigation">
          <Link to="/dashboard" className="nav-item">
            <LayoutDashboard size={19} /> Dashboard
          </Link>
        </nav>

        <p className="nav-label settings-label">PREFERENCES</p>
        <nav className="nav-menu" aria-label="Preferences navigation">
          <Link to="/settings" className="nav-item active" aria-current="page">
            <Settings size={19} /> Settings
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="ai-card">
            <div className="ai-heading">
              <Sparkles size={17} /> AI Assistant
            </div>
            <p>View live payment insights on your dashboard.</p>
            <Link to="/dashboard" style={{ textDecoration: "none" }}>
              <button type="button">
                Go to Dashboard <ArrowUpRight size={14} />
              </button>
            </Link>
          </div>
          <div className="profile">
            <div className="profile-avatar">{userInitials}</div>
            <div className="profile-info">
              <strong>{displayName}</strong>
              <small>{user?.email || "Account"}</small>
            </div>
            <button
              type="button"
              className="logout-icon-btn"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            <Menu size={21} /> InvoicePilot
          </div>
          <div className="breadcrumb">
            Preferences / <strong>Settings</strong>
          </div>
          <div className="top-actions">
            <Link to="/dashboard" className="lp-btn lp-btn-secondary" style={{ padding: "8px 14px", fontSize: "12px" }}>
              Back to Dashboard
            </Link>
            <div className="top-avatar">{userInitials}</div>
          </div>
        </header>

        <div className="dashboard">
          <section className="welcome-row">
            <div>
              <p className="date-text">ACCOUNT &amp; WORKSPACE</p>
              <h1>Settings</h1>
              <p className="welcome-subtitle">
                Manage your profile, invoice defaults, notification preferences,
                and account security.
              </p>
            </div>
          </section>

          <div className="settings-grid">
            {/* Profile & Business Defaults */}
            <form className="settings-card" onSubmit={handleSaveProfile}>
              <div className="settings-card-head">
                <div className="settings-card-title">
                  <div className="settings-card-icon" aria-hidden="true">
                    <User size={17} />
                  </div>
                  <div>
                    <h3>Profile &amp; Workspace Defaults</h3>
                    <p>
                      Updates are saved to MongoDB and applied across your
                      dashboard and new invoices.
                    </p>
                  </div>
                </div>
              </div>

              {profileStatus.message && (
                <div
                  role={profileStatus.type === "error" ? "alert" : "status"}
                  className={`settings-banner ${profileStatus.type}`}
                >
                  {profileStatus.message}
                </div>
              )}

              <div className="settings-form-grid">
                <div className="settings-field">
                  <label htmlFor="settings-name">Full Name</label>
                  <input
                    id="settings-name"
                    name="name"
                    type="text"
                    className="settings-input"
                    autoComplete="name"
                    value={profileForm.name}
                    onChange={handleProfileChange}
                    required
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-email">Email Address</label>
                  <input
                    id="settings-email"
                    type="email"
                    className="settings-input"
                    value={user?.email || ""}
                    disabled
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-business">
                    <Building2 size={12} style={{ verticalAlign: "-1px", marginRight: "4px" }} />
                    Business / Workspace Name
                  </label>
                  <input
                    id="settings-business"
                    name="businessName"
                    type="text"
                    className="settings-input"
                    placeholder="e.g. Studio North"
                    value={profileForm.businessName}
                    onChange={handleProfileChange}
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-phone">Phone Number (optional)</label>
                  <input
                    id="settings-phone"
                    name="phone"
                    type="tel"
                    className="settings-input"
                    autoComplete="tel"
                    placeholder="Optional contact number"
                    value={profileForm.phone}
                    onChange={handleProfileChange}
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-currency">Default Currency</label>
                  <select
                    id="settings-currency"
                    name="currency"
                    className="settings-select"
                    value={profileForm.currency}
                    onChange={handleProfileChange}
                  >
                    <option value="INR">INR (₹) — Indian Rupee</option>
                    <option value="USD">USD ($) — US Dollar</option>
                    <option value="EUR">EUR (€) — Euro</option>
                    <option value="GBP">GBP (£) — British Pound</option>
                  </select>
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-prefix">Invoice Number Prefix</label>
                  <input
                    id="settings-prefix"
                    name="invoicePrefix"
                    type="text"
                    className="settings-input"
                    maxLength={12}
                    placeholder="INV"
                    value={profileForm.invoicePrefix}
                    onChange={handleProfileChange}
                    required
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-due-days">Default Due Term (days)</label>
                  <input
                    id="settings-due-days"
                    name="defaultDueDays"
                    type="number"
                    min="0"
                    max="365"
                    className="settings-input"
                    value={profileForm.defaultDueDays}
                    onChange={handleProfileChange}
                    required
                  />
                </div>
              </div>

              <div className="settings-actions">
                <button
                  type="submit"
                  className="lp-btn lp-btn-primary"
                  style={{ padding: "10px 18px", fontSize: "13px" }}
                  disabled={profileSaving}
                >
                  <Save size={15} /> {profileSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>

            {/* Notification Preferences */}
            <section className="settings-card">
              <div className="settings-card-head">
                <div className="settings-card-title">
                  <div className="settings-card-icon" aria-hidden="true">
                    <Bell size={17} />
                  </div>
                  <div>
                    <h3>Notification Preferences</h3>
                    <p>Choose which billing updates you want saved to your account.</p>
                  </div>
                </div>
              </div>

              {notifStatus.message && (
                <div
                  role={notifStatus.type === "error" ? "alert" : "status"}
                  className={`settings-banner ${notifStatus.type}`}
                >
                  {notifStatus.message}
                </div>
              )}

              <div className="settings-toggle-list">
                <div className="settings-toggle-row">
                  <div>
                    <strong>Overdue invoice alerts</strong>
                    <p>Highlight overdue invoices and follow-up suggestions in Insights.</p>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={notifications.overdueAlerts}
                      onChange={() => handleToggleNotification("overdueAlerts")}
                      aria-label="Toggle overdue invoice alerts"
                    />
                    <span className="settings-slider" />
                  </label>
                </div>

                <div className="settings-toggle-row">
                  <div>
                    <strong>Payment received updates</strong>
                    <p>Track when client invoices transition to Paid status.</p>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={notifications.paymentReceived}
                      onChange={() => handleToggleNotification("paymentReceived")}
                      aria-label="Toggle payment received updates"
                    />
                    <span className="settings-slider" />
                  </label>
                </div>

                <div className="settings-toggle-row">
                  <div>
                    <strong>Weekly cash-flow summary</strong>
                    <p>Store your preference for weekly receivables summaries.</p>
                  </div>
                  <label className="settings-switch">
                    <input
                      type="checkbox"
                      checked={notifications.weeklySummary}
                      onChange={() => handleToggleNotification("weeklySummary")}
                      aria-label="Toggle weekly cash-flow summary"
                    />
                    <span className="settings-slider" />
                  </label>
                </div>
              </div>

              <div className="settings-actions">
                <button
                  type="button"
                  className="lp-btn lp-btn-primary"
                  style={{ padding: "10px 18px", fontSize: "13px" }}
                  onClick={handleSaveNotifications}
                  disabled={notifSaving}
                >
                  <Save size={15} /> {notifSaving ? "Saving..." : "Save Preferences"}
                </button>
              </div>
            </section>

            {/* Security / Change Password */}
            <form className="settings-card" onSubmit={handleUpdatePassword}>
              <div className="settings-card-head">
                <div className="settings-card-title">
                  <div className="settings-card-icon" aria-hidden="true">
                    <Lock size={17} />
                  </div>
                  <div>
                    <h3>Security &amp; Password</h3>
                    <p>Update your password securely (minimum 8 characters).</p>
                  </div>
                </div>
              </div>

              {passwordStatus.message && (
                <div
                  role={passwordStatus.type === "error" ? "alert" : "status"}
                  className={`settings-banner ${passwordStatus.type}`}
                >
                  {passwordStatus.message}
                </div>
              )}

              <div className="settings-form-grid">
                <div className="settings-field" style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="settings-current-pw">Current Password</label>
                  <div className="auth-input-wrap">
                    <input
                      id="settings-current-pw"
                      name="currentPassword"
                      type={showCurrentPw ? "text" : "password"}
                      className="settings-input has-toggle"
                      autoComplete="current-password"
                      value={passwordForm.currentPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                    <button
                      type="button"
                      className="auth-toggle-pw"
                      aria-label={showCurrentPw ? "Hide current password" : "Show current password"}
                      aria-pressed={showCurrentPw}
                      onClick={() => setShowCurrentPw((prev) => !prev)}
                    >
                      {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-new-pw">New Password</label>
                  <div className="auth-input-wrap">
                    <input
                      id="settings-new-pw"
                      name="newPassword"
                      type={showNewPw ? "text" : "password"}
                      className="settings-input has-toggle"
                      autoComplete="new-password"
                      minLength={8}
                      value={passwordForm.newPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                    <button
                      type="button"
                      className="auth-toggle-pw"
                      aria-label={showNewPw ? "Hide new password" : "Show new password"}
                      aria-pressed={showNewPw}
                      onClick={() => setShowNewPw((prev) => !prev)}
                    >
                      {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-confirm-pw">Confirm New Password</label>
                  <input
                    id="settings-confirm-pw"
                    name="confirmNewPassword"
                    type={showNewPw ? "text" : "password"}
                    className="settings-input"
                    autoComplete="new-password"
                    value={passwordForm.confirmNewPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </div>
              </div>

              <div className="settings-actions">
                <button
                  type="submit"
                  className="lp-btn lp-btn-primary"
                  style={{ padding: "10px 18px", fontSize: "13px" }}
                  disabled={passwordSaving}
                >
                  <Lock size={15} /> {passwordSaving ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>

            {/* Session */}
            <section className="settings-card">
              <div className="settings-card-head" style={{ marginBottom: 0, paddingBottom: 0, borderBottom: "none" }}>
                <div className="settings-card-title">
                  <div className="settings-card-icon" style={{ background: "#faecea", color: "#b44c3f" }} aria-hidden="true">
                    <LogOut size={17} />
                  </div>
                  <div>
                    <h3>Session</h3>
                    <p>Sign out of your InvoicePilot-AI account on this browser.</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="lp-btn lp-btn-secondary"
                  style={{ padding: "9px 16px", fontSize: "13px", color: "#b44c3f", borderColor: "#f0d3ce" }}
                  onClick={handleLogout}
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </section>
          </div>

          <footer className="footer">
            © 2026 InvoicePilot AI. Built for smarter business management.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default SettingsPage;
