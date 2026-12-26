import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getInvoices,
  createInvoice,
  getInvoiceInsights,
} from "../services/invoiceService";
import { useAuth } from "../context/AuthContext";
import {
  formatAmount,
  formatDueDate,
  getCurrencySymbol,
  getInitials,
  generateInvoiceNumber,
  getDefaultDueDate,
} from "../utils/formatters";
import {
  LayoutDashboard,
  FileText,
  Users,
  ChartNoAxesCombined,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CircleCheck,
  CircleAlert,
  Wallet,
  Sparkles,
  MoreHorizontal,
  Download,
  Menu,
  LogOut,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import "../App.css";
import "./LandingPage.css";

const chartData = [
  { month: "Jan", income: 18000, expenses: 9000 },
  { month: "Feb", income: 25000, expenses: 12000 },
  { month: "Mar", income: 22000, expenses: 14000 },
  { month: "Apr", income: 35000, expenses: 16000 },
  { month: "May", income: 30000, expenses: 18000 },
  { month: "Jun", income: 45000, expenses: 21000 },
  { month: "Jul", income: 52000, expenses: 25000 },
];

function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const userCurrency = user?.currency || "INR";
  const currencySymbol = getCurrencySymbol(userCurrency);
  const userPrefix = user?.invoicePrefix || "INV";
  const userDueDays = user?.defaultDueDays ?? 30;
  const displayName = user?.name || "User";
  const userInitials = getInitials(displayName);
  const workspaceName = user?.businessName || "My Workspace";
  const workspaceInitials = getInitials(workspaceName);

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [insights, setInsights] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [insightsError, setInsightsError] = useState("");
  const [showInsightsModal, setShowInsightsModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    client: "",
    amount: "",
    dueDate: "",
  });

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getInvoices();
      setInvoices(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load invoices. Please ensure the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchInsights = useCallback(async () => {
    setInsightsLoading(true);
    setInsightsError("");
    try {
      const response = await getInvoiceInsights();
      setInsights(response?.data || null);
    } catch (err) {
      setInsightsError(
        err.response?.data?.message ||
          "AI insights are currently unavailable. Please ensure the AI service is running."
      );
    } finally {
      setInsightsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadInvoices = async () => {
      try {
        const response = await getInvoices();
        if (isMounted) {
          setInvoices(Array.isArray(response?.data) ? response.data : []);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Failed to load invoices. Please ensure the backend server is running."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const loadInsights = async () => {
      try {
        const response = await getInvoiceInsights();
        if (isMounted) {
          setInsights(response?.data || null);
          setInsightsError("");
        }
      } catch (err) {
        if (isMounted) {
          setInsightsError(
            err.response?.data?.message ||
              "AI insights are currently unavailable. Please ensure the AI service is running."
          );
        }
      } finally {
        if (isMounted) {
          setInsightsLoading(false);
        }
      }
    };

    loadInvoices();
    loadInsights();

    return () => {
      isMounted = false;
    };
  }, []);

  const openInvoiceModal = () => {
    setFormError("");
    setFormData((prev) => ({
      ...prev,
      dueDate: prev.dueDate || getDefaultDueDate(userDueDays),
    }));
    setShowInvoiceModal(true);
  };

  const closeInvoiceModal = () => {
    if (isSubmitting) return;
    setFormError("");
    setShowInvoiceModal(false);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateInvoice = async (event) => {
    event.preventDefault();

    const clientName = formData.client.trim();
    const numericAmount = Number(formData.amount);

    if (
      !clientName ||
      !formData.dueDate ||
      Number.isNaN(numericAmount) ||
      numericAmount < 0
    ) {
      setFormError("Please enter a valid client name, amount, and due date.");
      return;
    }

    setIsSubmitting(true);
    setFormError("");

    try {
      await createInvoice({
        invoiceNumber: generateInvoiceNumber(userPrefix),
        clientName,
        amount: numericAmount,
        dueDate: formData.dueDate,
      });

      await Promise.all([fetchInvoices(), fetchInsights()]);

      setFormData({
        client: "",
        amount: "",
        dueDate: "",
      });

      setShowInvoiceModal(false);
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          "Failed to create invoice. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const todayFormatted = new Date()
    .toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    })
    .toUpperCase();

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
          <Link to="/dashboard" className="nav-item active" aria-current="page">
            <LayoutDashboard size={19} /> Dashboard
          </Link>
          <a className="nav-item" href="#recent-invoices">
            <FileText size={19} /> Invoices
          </a>
          <a className="nav-item" href="#recent-invoices">
            <Users size={19} /> Clients
          </a>
          <a className="nav-item" href="#revenue-overview">
            <ChartNoAxesCombined size={19} /> Analytics
          </a>
        </nav>

        <p className="nav-label settings-label">PREFERENCES</p>
        <nav className="nav-menu" aria-label="Preferences navigation">
          <Link to="/settings" className="nav-item">
            <Settings size={19} /> Settings
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="ai-card">
            <div className="ai-heading">
              <Sparkles size={17} /> AI Assistant
            </div>
            <p>Let AI help you manage invoices smarter.</p>
            <button type="button" onClick={() => setShowInsightsModal(true)}>
              Explore AI features <ArrowUpRight size={14} />
            </button>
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
            Workspace / <strong>Dashboard</strong>
          </div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
              <span>⌘ K</span>
            </div>
            <button type="button" className="notification" aria-label="Notifications">
              <Bell size={19} />
              <i />
            </button>
            <Link
              to="/settings"
              className="top-avatar"
              title="Account settings"
              style={{ textDecoration: "none" }}
            >
              {userInitials}
            </Link>
          </div>
        </header>

        <div className="dashboard">
          <section className="welcome-row">
            <div>
              <p className="date-text">{todayFormatted}</p>
              <h1>
                Good evening, {displayName.split(" ")[0]} <span>✦</span>
              </h1>
              <p className="welcome-subtitle">
                Here&apos;s what&apos;s happening with your business today.
              </p>
            </div>

            <button className="primary-btn" onClick={openInvoiceModal}>
              <Plus size={18} /> Create Invoice
            </button>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total Revenue</span>
                <div className="stat-icon green">
                  <Wallet size={19} />
                </div>
              </div>
              <h2>{formatAmount(124500, userCurrency)}</h2>
              <div className="stat-footer positive">
                <ArrowUpRight size={15} /> 12.8% <span>vs last month</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-top">
                <span>Paid Invoices</span>
                <div className="stat-icon blue">
                  <CircleCheck size={19} />
                </div>
              </div>
              <h2>48</h2>
              <div className="stat-footer positive">
                <ArrowUpRight size={15} /> 8.2% <span>vs last month</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-top">
                <span>Pending Payments</span>
                <div className="stat-icon orange">
                  <Clock size={19} />
                </div>
              </div>
              <h2>{formatAmount(32800, userCurrency)}</h2>
              <div className="stat-footer negative">
                <ArrowDownRight size={15} /> 3.4% <span>vs last month</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-top">
                <span>Overdue Invoices</span>
                <div className="stat-icon red">
                  <CircleAlert size={19} />
                </div>
              </div>
              <h2>06</h2>
              <div className="stat-footer neutral">Requires your attention</div>
            </div>
          </section>

          <section className="middle-grid" id="revenue-overview">
            <div className="panel revenue-panel">
              <div className="panel-heading">
                <div>
                  <h3>Revenue Overview</h3>
                  <p>Track your income and expenses</p>
                </div>
                <select defaultValue="7 months">
                  <option>7 months</option>
                  <option>12 months</option>
                </select>
              </div>
              <div className="chart-legend">
                <span>
                  <i className="legend-income" /> Income
                </span>
                <span>
                  <i className="legend-expense" /> Expenses
                </span>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#39765A" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#39765A" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#E8A45C" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#E8A45C" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#EDF0ED"
                    />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#89948D", fontSize: 12 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#89948D", fontSize: 12 }}
                    />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="income"
                      stroke="#39765A"
                      strokeWidth={2.5}
                      fill="url(#incomeFill)"
                    />
                    <Area
                      type="monotone"
                      dataKey="expenses"
                      stroke="#E8A45C"
                      strokeWidth={2}
                      fill="url(#expenseFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel ai-insights">
              <div className="insight-title">
                <div>
                  <Sparkles size={18} />
                </div>
                <span>AI INSIGHTS</span>
              </div>
              <h3>Your business at a glance</h3>
              <p className="insight-description">
                Here are some observations about your recent invoice activity.
              </p>
              {insightsLoading ? (
                <div className="insight-item">
                  <div
                    className="insight-bullet"
                    style={{ background: "#89948D" }}
                  />
                  <div>
                    <strong>Analyzing invoices...</strong>
                    <p>Generating live payment and cash-flow observations.</p>
                  </div>
                </div>
              ) : insightsError ? (
                <div className="insight-item">
                  <div className="insight-bullet orange-bullet" />
                  <div>
                    <strong>Insights unavailable</strong>
                    <p>{insightsError}</p>
                    <button
                      type="button"
                      onClick={fetchInsights}
                      style={{ ...retryButtonStyle, marginTop: "8px" }}
                    >
                      Retry
                    </button>
                  </div>
                </div>
              ) : !insights || !insights.observations?.length ? (
                <div className="insight-item">
                  <div
                    className="insight-bullet"
                    style={{ background: "#89948D" }}
                  />
                  <div>
                    <strong>No insights yet</strong>
                    <p>Create your first invoice to unlock live analysis.</p>
                  </div>
                </div>
              ) : (
                insights.observations.slice(0, 2).map((item, index) => (
                  <div className="insight-item" key={`${item.title}-${index}`}>
                    <div
                      className={`insight-bullet ${
                        item.type === "warning" ? "orange-bullet" : "green-bullet"
                      }`}
                      style={
                        item.type === "neutral"
                          ? { background: "#6688B1" }
                          : undefined
                      }
                    />
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.message}</p>
                    </div>
                  </div>
                ))
              )}
              <button
                type="button"
                className="insight-btn"
                onClick={() => setShowInsightsModal(true)}
              >
                View AI insights <ArrowUpRight size={15} />
              </button>
            </div>
          </section>

          <section className="panel invoices-panel" id="recent-invoices">
            <div className="panel-heading invoice-heading">
              <div>
                <h3>Recent Invoices</h3>
                <p>Keep track of your latest transactions</p>
              </div>
              <button className="view-all" type="button">
                View all <ArrowUpRight size={15} />
              </button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>INVOICE</th>
                    <th>CLIENT</th>
                    <th>DUE DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} style={tableStateStyle}>
                        Loading invoices...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td
                        colSpan={6}
                        style={{ ...tableStateStyle, color: "#C56D61" }}
                      >
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "10px",
                          }}
                        >
                          <span>{error}</span>
                          <button
                            type="button"
                            onClick={fetchInvoices}
                            style={retryButtonStyle}
                          >
                            Retry
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : invoices.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={tableStateStyle}>
                        No invoices found. Click &quot;Create Invoice&quot; to
                        add your first invoice.
                      </td>
                    </tr>
                  ) : (
                    invoices.map((invoice) => {
                      const status = invoice.status || "Pending";
                      return (
                        <tr key={invoice._id || invoice.invoiceNumber}>
                          <td className="invoice-id">{invoice.invoiceNumber}</td>
                          <td>
                            <div className="client-cell">
                              <div className="client-avatar">
                                {getInitials(invoice.clientName)}
                              </div>
                              {invoice.clientName}
                            </div>
                          </td>
                          <td>{formatDueDate(invoice.dueDate)}</td>
                          <td className="amount-cell">
                            {formatAmount(invoice.amount, userCurrency)}
                          </td>
                          <td>
                            <span className={`status ${status.toLowerCase()}`}>
                              {status}
                            </span>
                          </td>
                          <td>
                            <button className="more-btn" type="button" aria-label="Invoice options">
                              <MoreHorizontal size={19} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>
                {loading
                  ? "Loading invoices..."
                  : error
                    ? "Unable to load invoices"
                    : `Showing ${invoices.length} ${invoices.length === 1 ? "invoice" : "invoices"}`}
              </span>
              <button type="button">
                <Download size={15} /> Export
              </button>
            </div>
          </section>

          <footer className="footer">
            © 2026 InvoicePilot AI. Built for smarter business management.
          </footer>
        </div>
      </main>

      {showInsightsModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(25, 40, 32, 0.55)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            zIndex: 1000,
          }}
          onClick={() => setShowInsightsModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="insights-modal-title"
            style={{
              background: "#FFFFFF",
              width: "100%",
              maxWidth: "680px",
              maxHeight: "88vh",
              overflowY: "auto",
              padding: "28px",
              borderRadius: "16px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    color: "#39765A",
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.8px",
                    marginBottom: "6px",
                  }}
                >
                  <Sparkles size={15} /> AI INSIGHTS
                </div>
                <h2
                  id="insights-modal-title"
                  style={{ margin: 0, color: "#263D32", fontSize: "22px" }}
                >
                  Invoice Financial Analysis
                </h2>
                <p
                  style={{
                    color: "#89948D",
                    marginTop: "4px",
                    fontSize: "13px",
                  }}
                >
                  {insights?.analyzedAt
                    ? `Deterministic analysis as of ${formatDueDate(insights.analyzedAt)}`
                    : "Live payment trends, overdue alerts, and cash-flow observations."}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close insights"
                onClick={() => setShowInsightsModal(false)}
                style={{
                  border: "none",
                  background: "#F1F4F1",
                  borderRadius: "8px",
                  width: "34px",
                  height: "34px",
                  cursor: "pointer",
                  fontSize: "22px",
                  color: "#52665A",
                }}
              >
                ×
              </button>
            </div>

            {insightsLoading ? (
              <div
                style={{
                  padding: "36px 0",
                  textAlign: "center",
                  color: "#89948D",
                  fontSize: "13px",
                }}
              >
                Analyzing your invoices...
              </div>
            ) : insightsError ? (
              <div
                style={{
                  padding: "20px",
                  borderRadius: "10px",
                  background: "#FAECEA",
                  color: "#C56D61",
                  fontSize: "13px",
                  textAlign: "center",
                }}
              >
                <p style={{ marginBottom: "12px" }}>{insightsError}</p>
                <button
                  type="button"
                  onClick={fetchInsights}
                  style={retryButtonStyle}
                >
                  Retry Analysis
                </button>
              </div>
            ) : !insights ? (
              <div
                style={{
                  padding: "32px 0",
                  textAlign: "center",
                  color: "#89948D",
                  fontSize: "13px",
                }}
              >
                No analysis data available yet.
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                    gap: "12px",
                    marginBottom: "22px",
                  }}
                >
                  <div style={insightMetricCardStyle}>
                    <span style={insightMetricLabelStyle}>Total Invoiced</span>
                    <strong style={insightMetricValueStyle}>
                      {formatAmount(insights.totalInvoicedAmount, userCurrency)}
                    </strong>
                    <small style={insightMetricSubStyle}>
                      {insights.totalInvoiceCount}{" "}
                      {insights.totalInvoiceCount === 1 ? "invoice" : "invoices"}
                    </small>
                  </div>
                  <div style={insightMetricCardStyle}>
                    <span style={insightMetricLabelStyle}>Total Paid</span>
                    <strong
                      style={{ ...insightMetricValueStyle, color: "#39765A" }}
                    >
                      {formatAmount(insights.totalPaidAmount, userCurrency)}
                    </strong>
                    <small style={insightMetricSubStyle}>
                      {insights.collectionRate}% collected
                    </small>
                  </div>
                  <div style={insightMetricCardStyle}>
                    <span style={insightMetricLabelStyle}>Total Pending</span>
                    <strong
                      style={{ ...insightMetricValueStyle, color: "#C48C46" }}
                    >
                      {formatAmount(insights.totalPendingAmount, userCurrency)}
                    </strong>
                    <small style={insightMetricSubStyle}>
                      Due in 30d:{" "}
                      {formatAmount(
                        insights.upcomingCashFlow?.dueNext30Days?.amount || 0,
                        userCurrency
                      )}
                    </small>
                  </div>
                  <div style={insightMetricCardStyle}>
                    <span style={insightMetricLabelStyle}>Overdue</span>
                    <strong
                      style={{ ...insightMetricValueStyle, color: "#C56D61" }}
                    >
                      {formatAmount(insights.overdueAmount, userCurrency)}
                    </strong>
                    <small style={insightMetricSubStyle}>
                      {insights.overdueInvoiceCount}{" "}
                      {insights.overdueInvoiceCount === 1
                        ? "invoice"
                        : "invoices"}
                    </small>
                  </div>
                </div>

                <div style={{ marginBottom: "22px" }}>
                  <h3 style={insightSectionTitleStyle}>
                    Payment Status Distribution
                  </h3>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: "10px",
                    }}
                  >
                    {["Paid", "Pending", "Overdue"].map((statusKey) => {
                      const entry = insights.statusDistribution?.[statusKey] || {
                        count: 0,
                        amount: 0,
                      };
                      return (
                        <div
                          key={statusKey}
                          style={{
                            padding: "12px",
                            borderRadius: "10px",
                            background: "#F8FAF8",
                            border: "1px solid #EDF0ED",
                          }}
                        >
                          <span className={`status ${statusKey.toLowerCase()}`}>
                            {statusKey}
                          </span>
                          <div
                            style={{
                              marginTop: "8px",
                              fontSize: "15px",
                              fontWeight: 700,
                              color: "#263D32",
                            }}
                          >
                            {formatAmount(entry.amount, userCurrency)}
                          </div>
                          <div
                            style={{
                              fontSize: "11px",
                              color: "#89948D",
                              marginTop: "2px",
                            }}
                          >
                            {entry.count}{" "}
                            {entry.count === 1 ? "invoice" : "invoices"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div style={{ marginBottom: "22px" }}>
                  <h3 style={insightSectionTitleStyle}>
                    Key Financial Observations
                  </h3>
                  <div style={{ display: "grid", gap: "10px" }}>
                    {(insights.observations || []).map((item, index) => (
                      <div
                        key={`modal-${item.title}-${index}`}
                        style={{
                          display: "flex",
                          gap: "10px",
                          padding: "12px 14px",
                          borderRadius: "10px",
                          background: "#F8FAF8",
                          border: "1px solid #EDF0ED",
                        }}
                      >
                        <div
                          className={`insight-bullet ${
                            item.type === "warning"
                              ? "orange-bullet"
                              : "green-bullet"
                          }`}
                          style={
                            item.type === "neutral"
                              ? { background: "#6688B1" }
                              : undefined
                          }
                        />
                        <div>
                          <strong style={{ fontSize: "12px", color: "#263D32" }}>
                            {item.title}
                          </strong>
                          <p
                            style={{
                              fontSize: "12px",
                              color: "#68766B",
                              marginTop: "3px",
                              lineHeight: 1.5,
                            }}
                          >
                            {item.message}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: "22px" }}>
                  <h3 style={insightSectionTitleStyle}>
                    Follow-Up Recommendations
                  </h3>
                  {!insights.followUpRecommendations?.length ? (
                    <div
                      style={{
                        padding: "14px",
                        borderRadius: "10px",
                        background: "#EAF4EB",
                        color: "#39765A",
                        fontSize: "12px",
                        fontWeight: 500,
                      }}
                    >
                      No urgent payment follow-ups needed right now.
                    </div>
                  ) : (
                    <div style={{ display: "grid", gap: "10px" }}>
                      {insights.followUpRecommendations.map((rec) => (
                        <div
                          key={`${rec.invoiceNumber}-${rec.priority}`}
                          style={{
                            padding: "12px 14px",
                            borderRadius: "10px",
                            border: "1px solid #EDF0ED",
                            background: "#FFFFFF",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            gap: "12px",
                          }}
                        >
                          <div>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                flexWrap: "wrap",
                              }}
                            >
                              <strong
                                style={{ fontSize: "12px", color: "#315E46" }}
                              >
                                {rec.invoiceNumber}
                              </strong>
                              <span
                                style={{
                                  fontSize: "12px",
                                  color: "#263D32",
                                  fontWeight: 600,
                                }}
                              >
                                {rec.clientName}
                              </span>
                              <span
                                style={{ fontSize: "11px", color: "#89948D" }}
                              >
                                Due {formatDueDate(rec.dueDate)}
                              </span>
                            </div>
                            <p
                              style={{
                                fontSize: "12px",
                                color: "#68766B",
                                marginTop: "4px",
                                lineHeight: 1.45,
                              }}
                            >
                              {rec.reason}
                            </p>
                          </div>
                          <span
                            style={{
                              padding: "4px 8px",
                              borderRadius: "20px",
                              fontSize: "10px",
                              fontWeight: 700,
                              whiteSpace: "nowrap",
                              background:
                                rec.priority === "high" ? "#FAECEA" : "#FBF2E6",
                              color:
                                rec.priority === "high" ? "#C56D61" : "#C48C46",
                            }}
                          >
                            {rec.priority === "high"
                              ? "High priority"
                              : "Upcoming"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "8px",
              }}
            >
              <button
                type="button"
                onClick={fetchInsights}
                disabled={insightsLoading}
                style={{
                  ...cancelButtonStyle,
                  flex: "none",
                  padding: "10px 16px",
                  cursor: insightsLoading ? "not-allowed" : "pointer",
                  opacity: insightsLoading ? 0.7 : 1,
                }}
              >
                {insightsLoading ? "Refreshing..." : "Refresh Analysis"}
              </button>
              <button
                type="button"
                onClick={() => setShowInsightsModal(false)}
                style={{
                  ...submitButtonStyle,
                  flex: "none",
                  padding: "10px 18px",
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {showInvoiceModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(25, 40, 32, 0.55)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            zIndex: 1000,
          }}
          onClick={closeInvoiceModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="invoice-modal-title"
            style={{
              background: "#FFFFFF",
              width: "100%",
              maxWidth: "460px",
              padding: "30px",
              borderRadius: "16px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "24px",
              }}
            >
              <div>
                <h2
                  id="invoice-modal-title"
                  style={{
                    margin: 0,
                    color: "#263D32",
                    fontSize: "23px",
                  }}
                >
                  Create Invoice
                </h2>
                <p
                  style={{
                    color: "#89948D",
                    marginBottom: 0,
                    fontSize: "14px",
                  }}
                >
                  Enter the details for your new invoice.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close form"
                onClick={closeInvoiceModal}
                disabled={isSubmitting}
                style={{
                  border: "none",
                  background: "#F1F4F1",
                  borderRadius: "8px",
                  width: "34px",
                  height: "34px",
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                  fontSize: "22px",
                  color: "#52665A",
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateInvoice}>
              {formError && (
                <div
                  role="alert"
                  style={{
                    marginBottom: "18px",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    background: "#FAECEA",
                    color: "#C56D61",
                    fontSize: "13px",
                    fontWeight: 500,
                  }}
                >
                  {formError}
                </div>
              )}

              <div style={{ marginBottom: "18px" }}>
                <label htmlFor="client" style={labelStyle}>
                  Client Name
                </label>
                <input
                  id="client"
                  name="client"
                  type="text"
                  placeholder="Enter client or company name"
                  value={formData.client}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: "18px" }}>
                <label htmlFor="amount" style={labelStyle}>
                  Invoice Amount ({currencySymbol})
                </label>
                <input
                  id="amount"
                  name="amount"
                  type="number"
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  value={formData.amount}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: "25px" }}>
                <label htmlFor="dueDate" style={labelStyle}>
                  Due Date
                </label>
                <input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={formData.dueDate}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="button"
                  onClick={closeInvoiceModal}
                  disabled={isSubmitting}
                  style={{
                    ...cancelButtonStyle,
                    cursor: isSubmitting ? "not-allowed" : "pointer",
                    opacity: isSubmitting ? 0.7 : 1,
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    ...submitButtonStyle,
                    cursor: isSubmitting ? "not-allowed" : "pointer",
                    opacity: isSubmitting ? 0.7 : 1,
                  }}
                >
                  <Plus size={17} />{" "}
                  {isSubmitting ? "Creating..." : "Create Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  color: "#34483D",
  fontSize: "14px",
  fontWeight: 600,
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "12px 14px",
  border: "1px solid #DDE5DE",
  borderRadius: "8px",
  outlineColor: "#39765A",
  fontSize: "14px",
  color: "#263D32",
  background: "#FFFFFF",
};

const cancelButtonStyle = {
  flex: 1,
  padding: "12px",
  border: "1px solid #DDE5DE",
  borderRadius: "8px",
  background: "#FFFFFF",
  color: "#52665A",
  cursor: "pointer",
  fontWeight: 600,
};

const submitButtonStyle = {
  flex: 1,
  padding: "12px",
  border: "none",
  borderRadius: "8px",
  background: "#315C49",
  color: "#FFFFFF",
  cursor: "pointer",
  fontWeight: 600,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "7px",
};

const tableStateStyle = {
  textAlign: "center",
  padding: "32px 17px",
  color: "#89948D",
  fontSize: "12px",
};

const retryButtonStyle = {
  padding: "6px 14px",
  border: "1px solid #DDE5DE",
  borderRadius: "6px",
  background: "#FFFFFF",
  color: "#315C49",
  fontSize: "11px",
  fontWeight: 600,
  cursor: "pointer",
};

const insightMetricCardStyle = {
  padding: "14px",
  borderRadius: "10px",
  border: "1px solid #EDF0ED",
  background: "#F8FAF8",
  display: "flex",
  flexDirection: "column",
  gap: "4px",
};

const insightMetricLabelStyle = {
  fontSize: "11px",
  color: "#89948D",
  fontWeight: 500,
};

const insightMetricValueStyle = {
  fontSize: "18px",
  color: "#263D32",
  fontWeight: 700,
  letterSpacing: "-0.4px",
};

const insightMetricSubStyle = {
  fontSize: "10px",
  color: "#89948D",
};

const insightSectionTitleStyle = {
  fontSize: "13px",
  fontWeight: 700,
  color: "#263D32",
  marginBottom: "10px",
};

export default DashboardPage;
