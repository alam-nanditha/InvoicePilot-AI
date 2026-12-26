import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FileText,
  Eye,
  EyeOff,
  CircleAlert,
  ArrowLeft,
  CircleCheck,
  Sparkles,
  Clock,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./LandingPage.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (error) setError("");
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();

    if (!trimmedName || trimmedName.length < 2) {
      nextErrors.name = "Full name must be at least 2 characters.";
    }
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!formData.password || formData.password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = "Passwords do not match.";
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
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <aside className="auth-brand-panel" aria-label="InvoicePilot-AI benefits">
        <Link to="/" className="lp-brand">
          <span className="lp-brand-icon" aria-hidden="true">
            <FileText size={20} />
          </span>
          <span>
            InvoicePilot<span className="lp-brand-dot">.</span>
          </span>
        </Link>

        <div className="auth-brand-body">
          <h1>Create your InvoicePilot workspace</h1>
          <p>
            Start organizing client invoices, monitoring upcoming due dates, and
            acting on live financial insights in minutes.
          </p>

          <div className="auth-highlights">
            <div className="auth-highlight-item">
              <span className="auth-highlight-dot" aria-hidden="true">
                <CircleCheck size={16} />
              </span>
              <span>Private workspace tied securely to your account</span>
            </div>
            <div className="auth-highlight-item">
              <span className="auth-highlight-dot" aria-hidden="true">
                <Clock size={16} />
              </span>
              <span>Track Paid, Pending, and Overdue invoices effortlessly</span>
            </div>
            <div className="auth-highlight-item">
              <span className="auth-highlight-dot" aria-hidden="true">
                <Sparkles size={16} />
              </span>
              <span>Customizable currency, prefix &amp; notification preferences</span>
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

          <h2>Create account</h2>
          <p className="auth-subtitle">
            Get started with smart invoicing and financial analysis.
          </p>

          {error && (
            <div className="auth-alert" role="alert">
              <CircleAlert size={17} style={{ flexShrink: 0, marginTop: "1px" }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="signup-name">Full name</label>
              <input
                id="signup-name"
                name="name"
                type="text"
                className="auth-input"
                placeholder="Your full name"
                autoComplete="name"
                enterKeyHint="next"
                value={formData.name}
                onChange={handleChange}
                disabled={isSubmitting}
                required
              />
              {fieldErrors.name && (
                <span className="auth-field-error">{fieldErrors.name}</span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="signup-email">Email address</label>
              <input
                id="signup-email"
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
              <label htmlFor="signup-password">Password</label>
              <div className="auth-input-wrap">
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  className="auth-input has-toggle"
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  enterKeyHint="next"
                  minLength={8}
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
              {fieldErrors.password ? (
                <span className="auth-field-error">{fieldErrors.password}</span>
              ) : (
                <span className="auth-hint">Minimum 8 characters.</span>
              )}
            </div>

            <div className="auth-field" style={{ marginBottom: "24px" }}>
              <label htmlFor="signup-confirm-password">Confirm password</label>
              <div className="auth-input-wrap">
                <input
                  id="signup-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  className="auth-input has-toggle"
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  enterKeyHint="done"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  required
                />
                <button
                  type="button"
                  className="auth-toggle-pw"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  aria-pressed={showConfirmPassword}
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <span className="auth-field-error">
                  {fieldErrors.confirmPassword}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="lp-btn lp-btn-primary lp-btn-full lp-btn-lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default SignupPage;
