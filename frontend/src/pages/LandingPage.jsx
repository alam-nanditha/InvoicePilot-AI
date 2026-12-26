import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Sparkles,
  CircleCheck,
  Clock,
  TrendingUp,
  BellRing,
  BarChart3,
  ArrowRight,
  Menu,
  X,
  ShieldCheck,
  Check,
  LayoutDashboard,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./LandingPage.css";

const features = [
  {
    icon: FileText,
    title: "Smart Invoice Management",
    description:
      "Create, organize, update, and manage every client invoice from a clean workspace backed by persistent cloud storage.",
  },
  {
    icon: Sparkles,
    title: "AI-Powered Financial Insights",
    description:
      "Turn raw invoice records into clear financial observations, overdue alerts, and collection health summaries automatically.",
  },
  {
    icon: Clock,
    title: "Payment Tracking",
    description:
      "Monitor Paid, Pending, and Overdue statuses with due-date tracking so nothing slips through the cracks.",
  },
  {
    icon: TrendingUp,
    title: "Cash Flow Analysis",
    description:
      "See upcoming receivables due in the next 7 and 30 days alongside total billed, paid, and pending amounts.",
  },
  {
    icon: BellRing,
    title: "Automated Follow-Up Recommendations",
    description:
      "Get prioritized follow-up suggestions ranked by overdue age and amount so you know which clients to contact first.",
  },
  {
    icon: BarChart3,
    title: "Business Analytics",
    description:
      "Review payment status distribution, collection rates, and client concentration in one cohesive dashboard.",
  },
];

const steps = [
  {
    number: "1",
    title: "Create and manage invoices",
    description:
      "Add client details, amounts, and due dates in seconds. Customize your currency and invoice prefix from Settings.",
  },
  {
    number: "2",
    title: "Track payments and due dates",
    description:
      "Keep a real-time view of every invoice status, pending balance, and upcoming deadline across your business.",
  },
  {
    number: "3",
    title: "Get intelligent financial insights",
    description:
      "Our deterministic analytics service highlights overdue risk, collection rates, and prioritized follow-up actions.",
  },
];

const benefits = [
  {
    title: "Keep every invoice organized in one place",
    description:
      "Eliminate scattered spreadsheets with a dedicated, authenticated workspace tied to your account.",
  },
  {
    title: "Understand your collections at a glance",
    description:
      "Measure how much of your billed revenue is already collected and catch payment delays early.",
  },
  {
    title: "Monitor upcoming payments with confidence",
    description:
      "Stay prepared for the next 7 and 30 days with structured cash-flow visibility and follow-up guidance.",
  },
];

function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="lp-page" id="home">
      {/* A. Navigation Bar */}
      <header className="lp-header">
        <div className="lp-container lp-header-inner">
          <a href="#home" className="lp-brand" aria-label="InvoicePilot-AI Home">
            <span className="lp-brand-icon" aria-hidden="true">
              <FileText size={20} />
            </span>
            <span>
              InvoicePilot<span className="lp-brand-dot">.</span>
            </span>
          </a>

          <nav className="lp-nav" aria-label="Primary">
            <ul className="lp-nav-links">
              <li>
                <a href="#home" aria-current="page">
                  Home
                </a>
              </li>
              <li>
                <a href="#features">Features</a>
              </li>
              <li>
                <a href="#about">About</a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
            </ul>

            <div className="lp-nav-actions">
              {isAuthenticated ? (
                <Link to="/dashboard" className="lp-btn lp-btn-primary">
                  <LayoutDashboard size={16} /> Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="lp-btn lp-btn-ghost">
                    Login
                  </Link>
                  <Link to="/signup" className="lp-btn lp-btn-primary">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </nav>

          <button
            type="button"
            className="lp-menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div
          id="mobile-nav-menu"
          className={`lp-mobile-drawer ${menuOpen ? "open" : ""}`}
        >
          <ul className="lp-mobile-links">
            <li>
              <a href="#home" onClick={closeMenu}>
                Home
              </a>
            </li>
            <li>
              <a href="#features" onClick={closeMenu}>
                Features
              </a>
            </li>
            <li>
              <a href="#about" onClick={closeMenu}>
                About
              </a>
            </li>
            <li>
              <a href="#contact" onClick={closeMenu}>
                Contact
              </a>
            </li>
          </ul>
          <div className="lp-mobile-actions">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="lp-btn lp-btn-primary"
                style={{ gridColumn: "1 / -1" }}
                onClick={closeMenu}
              >
                <LayoutDashboard size={16} /> Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="lp-btn lp-btn-secondary" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/signup" className="lp-btn lp-btn-primary" onClick={closeMenu}>
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* B. Hero Section */}
        <section className="lp-hero">
          <div className="lp-container lp-hero-grid">
            <div className="lp-hero-copy">
              <div className="lp-eyebrow">
                <Sparkles size={14} /> Built for Smarter Invoice Management
              </div>
              <h1>
                Smart Invoicing. <span>Smarter Financial Decisions.</span>
              </h1>
              <p className="lp-hero-desc">
                InvoicePilot-AI brings invoice management, payment tracking, and
                real-time financial analysis into one calm, focused workspace — so
                you always know what is paid, what is pending, and what needs
                follow-up.
              </p>
              <div className="lp-hero-actions">
                <Link
                  to={isAuthenticated ? "/dashboard" : "/signup"}
                  className="lp-btn lp-btn-primary lp-btn-lg"
                >
                  {isAuthenticated ? "Open Dashboard" : "Get Started Free"}{" "}
                  <ArrowRight size={17} />
                </Link>
                <a href="#features" className="lp-btn lp-btn-secondary lp-btn-lg">
                  Explore Features
                </a>
              </div>
              <div className="lp-hero-trust">
                <span>
                  <CircleCheck size={16} /> Secure JWT Authentication
                </span>
                <span>
                  <ShieldCheck size={16} /> MongoDB Cloud Persistence
                </span>
                <span>
                  <Sparkles size={16} /> Live Financial Analysis
                </span>
              </div>
            </div>

            <div className="lp-preview-wrap" aria-label="Sample dashboard preview">
              <div className="lp-preview-card">
                <div className="lp-preview-chrome">
                  <div className="lp-chrome-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </div>
                  <span className="lp-chrome-label">InvoicePilot-AI · Preview</span>
                  <span style={{ width: "36px" }} />
                </div>

                <div className="lp-preview-body">
                  <div className="lp-preview-stats">
                    <div className="lp-pstat">
                      <small>Total Billed</small>
                      <strong>₹1,24,500</strong>
                      <em>Collection 73.6%</em>
                    </div>
                    <div className="lp-pstat">
                      <small>Collected</small>
                      <strong>₹91,700</strong>
                      <em>On track</em>
                    </div>
                    <div className="lp-pstat">
                      <small>Pending</small>
                      <strong>₹32,800</strong>
                      <em className="warn">2 due soon</em>
                    </div>
                  </div>

                  <div className="lp-preview-chart-box">
                    <div className="lp-preview-chart-head">
                      <strong>Cash Flow Trend</strong>
                      <span>+12.8%</span>
                    </div>
                    <svg
                      viewBox="0 0 360 88"
                      width="100%"
                      height="88"
                      role="img"
                      aria-label="Illustrative upward cash flow chart"
                    >
                      <defs>
                        <linearGradient id="heroAreaFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#39765A" stopOpacity="0.24" />
                          <stop offset="100%" stopColor="#39765A" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="22" x2="360" y2="22" stroke="#edf2ed" strokeDasharray="3 3" />
                      <line x1="0" y1="50" x2="360" y2="50" stroke="#edf2ed" strokeDasharray="3 3" />
                      <line x1="0" y1="78" x2="360" y2="78" stroke="#edf2ed" strokeDasharray="3 3" />
                      <path
                        d="M0 68 C50 64, 70 48, 115 52 C160 56, 185 32, 230 35 C275 38, 305 18, 360 12 L360 86 L0 86 Z"
                        fill="url(#heroAreaFill)"
                      />
                      <path
                        d="M0 68 C50 64, 70 48, 115 52 C160 56, 185 32, 230 35 C275 38, 305 18, 360 12"
                        fill="none"
                        stroke="#315e46"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  <div className="lp-preview-insight">
                    <div className="lp-preview-insight-icon" aria-hidden="true">
                      <Sparkles size={14} />
                    </div>
                    <div>
                      <strong>AI Insights · Payment Follow-Up</strong>
                      <p>
                        1 overdue invoice requires attention. Prioritized reminder
                        recommendations are ready in your dashboard.
                      </p>
                    </div>
                  </div>

                  <div className="lp-preview-rows">
                    <div className="lp-prow">
                      <span className="lp-prow-id">INV-2026-001</span>
                      <span className="lp-prow-client">Acme Technologies</span>
                      <span className="lp-prow-amt">₹24,500</span>
                      <span className="status paid">Paid</span>
                    </div>
                    <div className="lp-prow">
                      <span className="lp-prow-id">INV-2026-002</span>
                      <span className="lp-prow-client">Bright Solutions</span>
                      <span className="lp-prow-amt">₹18,000</span>
                      <span className="status pending">Pending</span>
                    </div>
                    <div className="lp-prow">
                      <span className="lp-prow-id">INV-2026-003</span>
                      <span className="lp-prow-client">Nova Enterprises</span>
                      <span className="lp-prow-amt">₹14,800</span>
                      <span className="status overdue">Overdue</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* C. Features Section */}
        <section className="lp-section" id="features">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-section-kicker">Features</span>
              <h2>Everything you need to stay on top of billing</h2>
              <p>
                Purpose-built tools that combine clean invoice workflows with
                accurate, deterministic financial insights.
              </p>
            </div>

            <div className="lp-features-grid">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article className="lp-feature-card" key={feature.title}>
                    <div className="lp-feature-icon" aria-hidden="true">
                      <Icon size={21} />
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* D. How It Works */}
        <section className="lp-section lp-section-muted">
          <div className="lp-container">
            <div className="lp-section-head">
              <span className="lp-section-kicker">How It Works</span>
              <h2>Three simple steps to clearer finances</h2>
              <p>
                Go from creating your first invoice to reviewing actionable
                collection insights in minutes.
              </p>
            </div>

            <div className="lp-steps-grid">
              {steps.map((step) => (
                <article className="lp-step-card" key={step.number}>
                  <div className="lp-step-number" aria-hidden="true">
                    {step.number}
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* E. Benefits Section */}
        <section className="lp-section" id="about">
          <div className="lp-container lp-benefits-grid">
            <div className="lp-benefits-copy">
              <span className="lp-section-kicker">Why InvoicePilot-AI</span>
              <h2>Designed to bring calm clarity to business cash flow</h2>
              <p>
                Instead of digging through rows of spreadsheets, InvoicePilot-AI
                organizes every invoice under your secure account and surfaces the
                numbers that actually guide decisions.
              </p>

              <div className="lp-benefits-list">
                {benefits.map((benefit) => (
                  <div className="lp-benefit-item" key={benefit.title}>
                    <div className="lp-benefit-check" aria-hidden="true">
                      <Check size={16} />
                    </div>
                    <div>
                      <strong>{benefit.title}</strong>
                      <p>{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lp-benefits-panel">
              <div className="lp-benefits-panel-tag">
                <Sparkles size={14} /> Built-In Analytics Engine
              </div>
              <h3>Accurate insights directly from your live invoice data</h3>
              <p>
                Our dedicated Python FastAPI analytics service evaluates your real
                invoices without guesswork, giving you consistent metrics every
                time you add or review billing records.
              </p>
              <div className="lp-metric-stack">
                <div className="lp-metric-row">
                  <span>Overdue invoice detection</span>
                  <strong>Automatic</strong>
                </div>
                <div className="lp-metric-row">
                  <span>Upcoming cash-flow windows</span>
                  <strong>7 &amp; 30 Days</strong>
                </div>
                <div className="lp-metric-row">
                  <span>Per-account data isolation</span>
                  <strong>JWT Protected</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* F. Call-to-Action Section */}
        <section className="lp-cta-section">
          <div className="lp-container">
            <div className="lp-cta-card">
              <h2>Ready to take control of your invoices?</h2>
              <p>
                Create your workspace account and start managing invoices,
                tracking payments, and reviewing intelligent financial insights.
              </p>
              <Link
                to={isAuthenticated ? "/dashboard" : "/signup"}
                className="lp-btn lp-btn-light lp-btn-lg"
              >
                {isAuthenticated ? "Go to Dashboard" : "Get Started Free"}{" "}
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* G. Footer */}
      <footer className="lp-footer" id="contact">
        <div className="lp-container">
          <div className="lp-footer-grid">
            <div className="lp-footer-about">
              <a href="#home" className="lp-brand">
                <span className="lp-brand-icon" aria-hidden="true">
                  <FileText size={19} />
                </span>
                <span>
                  InvoicePilot<span className="lp-brand-dot">.</span>
                </span>
              </a>
              <p>
                A full-stack invoice management platform with live payment
                tracking and deterministic financial insights powered by React,
                Express, MongoDB, and FastAPI.
              </p>
            </div>

            <div className="lp-footer-col">
              <h4>Navigation</h4>
              <ul>
                <li>
                  <a href="#home">Home</a>
                </li>
                <li>
                  <a href="#features">Features</a>
                </li>
                <li>
                  <a href="#about">About</a>
                </li>
                <li>
                  <Link to="/login">Login</Link>
                </li>
                <li>
                  <Link to="/signup">Get Started</Link>
                </li>
              </ul>
            </div>

            <div className="lp-footer-col">
              <h4>Workspace</h4>
              <p className="lp-footer-note">
                Sign in to access your private invoice dashboard, configure
                workspace preferences in Settings, and view AI-powered financial
                insights.
              </p>
            </div>
          </div>

          <div className="lp-footer-bottom">
            <span>© 2026 InvoicePilot-AI. All rights reserved.</span>
            <span>Smart invoicing &amp; financial analytics</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
