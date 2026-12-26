import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FileText,
  Eye,
  EyeOff,
  CircleAlert,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./LandingPage.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/dashboard";

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (error) setError("");
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = formData.email.trim();

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!formData.password) {
      nextErrors.password = "Please enter your password.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setError("");

    try {
      await login({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe: formData.rememberMe,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to sign in. Please check your credentials and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <aside className="auth-brand-panel" aria-label="InvoicePilot-AI highlights">
        <Link to="/" className="lp-brand">
          <span className="lp-brand-icon" aria-hidden="true">
            <FileText size={20} />
          </span>
          <span>
            InvoicePilot<span className="lp-brand-dot">.</span>
          </span>
        </Link>

        <div className="auth-brand-body">
          <h1>Welcome back to clearer billing</h1>
          <p>
            Sign in to view your invoice workspace, track upcoming payments, and
            review real-time financial insights.
          </p>

          <div className="auth-highlights">
            <div className="auth-highlight-item">
              <span className="auth-highlight-dot" aria-hidden="true">
                <ShieldCheck size={16} />
              </span>
              <span>Protected with bcrypt password hashing &amp; JWT sessions</span>
            </div>
            <div className="auth-highlight-item">
              <span className="auth-highlight-dot" aria-hidden="true">
                <Sparkles size={16} />
              </span>
              <span>Live AI-powered overdue alerts &amp; follow-up guidance</span>
            </div>
            <div className="auth-highlight-item">
              <span className="auth-highlight-dot" aria-hidden="true">
                <TrendingUp size={16} />
              </span>
              <span>Private invoice &amp; cash-flow tracking for your account</span>
            </div>
          </div>
        </div>

        <p className="auth-brand-footer">© 2026 InvoicePilot-AI</p>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <Link to="/" className="lp-brand">
              <span className="lp-brand-icon" aria-hidden="true">
                <FileText size={19} />
              </span>
              <span>
                InvoicePilot<span className="lp-brand-dot">.</span>
              </span>
            </Link>
          </div>

          <Link to="/" className="auth-back-link">
            <ArrowLeft size={15} /> Back to home
          </Link>

          <h2>Sign in</h2>
          <p className="auth-subtitle">
            Enter your email and password to access your workspace.
          </p>

          {error && (
            <div className="auth-alert" role="alert">
              <CircleAlert size={17} style={{ flexShrink: 0, marginTop: "1px" }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                name="email"
                type="email"
                className="auth-input"
                placeholder="you@company.com"
                autoComplete="username"
                spellCheck="false"
                enterKeyHint="next"
                value={formData.email}
                onChange={handleChange}
                disabled={isSubmitting}
                required
              />
              {fieldErrors.email && (
                <span className="auth-field-error">{fieldErrors.email}</span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <div className="auth-input-wrap">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  className="auth-input has-toggle"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  enterKeyHint="done"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  required
                />
                <button
                  type="button"
                  className="auth-toggle-pw"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="auth-field-error">{fieldErrors.password}</span>
              )}
            </div>

            <div className="auth-row">
              <label className="auth-checkbox" htmlFor="login-remember">
                <input
                  id="login-remember"
                  name="rememberMe"
                  type="checkbox"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  disabled={isSubmitting}
                />
                <span>Keep me signed in for 30 days</span>
              </label>
            </div>

            <button
              type="submit"
              className="lp-btn lp-btn-primary lp-btn-full lp-btn-lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
