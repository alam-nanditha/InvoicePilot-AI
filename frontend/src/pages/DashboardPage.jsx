import { useState, useEffect, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getInvoices,
  createInvoice,
  updateInvoice,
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
  Clock,
  CircleCheck,
  CircleAlert,
  Wallet,
  Sparkles,
  MoreHorizontal,
  Download,
  Menu,
  LogOut,
  Pencil,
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
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [insights, setInsights] = useState(null);
  const [insightsLoading, setInsightsLoading] = useState(true);
  const [insightsError, setInsightsError] = useState("");
  const [showInsightsModal, setShowInsightsModal] = useState(false);

  // Create invoice state
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState({
    client: "",
    amount: "",
    dueDate: "",
  });

  // Edit invoice state
  const [activeInvoiceMenu, setActiveInvoiceMenu] = useState(null);
  const [showEditInvoiceModal, setShowEditInvoiceModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [isUpdatingInvoice, setIsUpdatingInvoice] = useState(false);
  const [editInvoiceError, setEditInvoiceError] = useState("");
  const [editFormData, setEditFormData] = useState({
    clientName: "",
    amount: "",
    dueDate: "",
    status: "Pending",
  });

  // Calculate dashboard statistics from actual invoices.
  const invoiceStats = useMemo(() => {
    return invoices.reduce(
      (stats, invoice) => {
        const amount = Number(invoice.amount) || 0;

        if (invoice.status === "Paid") {
          stats.totalRevenue += amount;
          stats.paidCount += 1;
        } else if (invoice.status === "Pending") {
          stats.pendingAmount += amount;
        } else if (invoice.status === "Overdue") {
          stats.overdueCount += 1;
        }

        return stats;
      },
      {
        totalRevenue: 0,
        paidCount: 0,
        pendingAmount: 0,
        overdueCount: 0,
      }
    );
  }, [invoices]);

  // Group real invoice amounts by creation month for the latest 7 months.
  const chartData = useMemo(() => {
    const today = new Date();
    const months = [];

    for (let i = 6; i >= 0; i -= 1) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      months.push({
        key,
        month: date.toLocaleDateString("en-US", { month: "short" }),
        invoiced: 0,
        invoiceCount: 0,
      });
    }

    const monthMap = new Map(months.map((month) => [month.key, month]));

    invoices.forEach((invoice) => {
      if (!invoice.createdAt) return;

      const date = new Date(invoice.createdAt);
      if (Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      const month = monthMap.get(key);

      if (month) {
        month.invoiced += Number(invoice.amount) || 0;
        month.invoiceCount += 1;
      }
    });

    return months;
  }, [invoices]);

  const hasChartActivity = chartData.some(
    (month) => month.invoiceCount > 0
  );

  // Filter recent invoices by invoice number, client name, or payment status.
  const filteredInvoices = useMemo(() => {
    const query = invoiceSearchQuery.trim().toLowerCase();

    if (!query) return invoices;

    return invoices.filter((invoice) => {
      const invoiceNumber = String(invoice.invoiceNumber || "").toLowerCase();
      const clientName = String(invoice.clientName || "").toLowerCase();
      const status = String(invoice.status || "Pending").toLowerCase();

      return (
        invoiceNumber.includes(query) ||
        clientName.includes(query) ||
        status.includes(query)
      );
    });
  }, [invoices, invoiceSearchQuery]);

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
        if (isMounted) setLoading(false);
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
        if (isMounted) setInsightsLoading(false);
      }
    };

    loadInvoices();
    loadInsights();

    return () => {
      isMounted = false;
    };
  }, []);

  // CREATE INVOICE FUNCTIONS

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
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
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

  // EDIT INVOICE FUNCTIONS

  // Convert an invoice date into the YYYY-MM-DD format required by date inputs.
  const getDateInputValue = (dateValue) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Open the edit popup and fill it with the selected invoice's details.
  const openEditInvoice = (invoice) => {
    setEditingInvoice(invoice);
    setEditInvoiceError("");

    setEditFormData({
      clientName: invoice.clientName || "",
      amount: String(invoice.amount ?? ""),
      dueDate: getDateInputValue(invoice.dueDate),
      status: invoice.status || "Pending",
    });

    setActiveInvoiceMenu(null);
    setShowEditInvoiceModal(true);
  };

  const closeEditInvoiceModal = () => {
    if (isUpdatingInvoice) return;

    setShowEditInvoiceModal(false);
    setEditingInvoice(null);
    setEditInvoiceError("");
  };

  const handleEditInputChange = (event) => {
    const { name, value } = event.target;

    setEditFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save the edited invoice using the existing updateInvoice API.
  const handleUpdateInvoice = async (event) => {
    event.preventDefault();

    if (!editingInvoice?._id) {
      setEditInvoiceError("Unable to identify this invoice. Please try again.");
      return;
    }

    const clientName = editFormData.clientName.trim();
    const numericAmount = Number(editFormData.amount);
    const validStatuses = ["Pending", "Paid", "Overdue"];

    if (
      !clientName ||
      !editFormData.dueDate ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !validStatuses.includes(editFormData.status)
    ) {
      setEditInvoiceError("Please enter valid invoice details.");
      return;
    }

    setIsUpdatingInvoice(true);
    setEditInvoiceError("");

    try {
      await updateInvoice(editingInvoice._id, {
        clientName,
        amount: numericAmount,
        dueDate: editFormData.dueDate,
        status: editFormData.status,
      });

      await Promise.all([fetchInvoices(), fetchInsights()]);

      setShowEditInvoiceModal(false);
      setEditingInvoice(null);
    } catch (err) {
      setEditInvoiceError(
        err.response?.data?.message ||
        "Failed to update invoice. Please try again."
      );
    } finally {
      setIsUpdatingInvoice(false);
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

  const statsUnavailable = loading || Boolean(error);

  return (
    <div className="app">
      <aside className="sidebar">
        <Link
          to="/"
          className="brand"
          style={{ textDecoration: "none", color: "inherit" }}
        >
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
            <button
              type="button"
              onClick={() => setShowInsightsModal(true)}
            >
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

            <button
              type="button"
              className="notification"
              aria-label="Notifications"
            >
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

          {/* Live dashboard statistics */}
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total Revenue</span>
                <div className="stat-icon green">
                  <Wallet size={19} />
                </div>
              </div>

              <h2>
                {statsUnavailable
                  ? "—"
                  : formatAmount(invoiceStats.totalRevenue, userCurrency)}
              </h2>

              <div className="stat-footer positive">
                Revenue collected from paid invoices
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Paid Invoices</span>
                <div className="stat-icon blue">
                  <CircleCheck size={19} />
                </div>
              </div>

              <h2>{statsUnavailable ? "—" : invoiceStats.paidCount}</h2>

              <div className="stat-footer positive">
                Invoices marked as paid
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Pending Payments</span>
                <div className="stat-icon orange">
                  <Clock size={19} />
                </div>
              </div>

              <h2>
                {statsUnavailable
                  ? "—"
                  : formatAmount(invoiceStats.pendingAmount, userCurrency)}
              </h2>

              <div className="stat-footer negative">
                Amount awaiting payment
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Overdue Invoices</span>
                <div className="stat-icon red">
                  <CircleAlert size={19} />
                </div>
              </div>

              <h2>{statsUnavailable ? "—" : invoiceStats.overdueCount}</h2>

              <div className="stat-footer neutral">
                Invoices requiring attention
              </div>
            </div>
          </section>

          {/* Real invoice activity chart */}
          <section className="middle-grid" id="revenue-overview">
            <div className="panel revenue-panel">
              <div className="panel-heading">
                <div>
                  <h3>Invoice Activity</h3>
                  <p>Invoice amounts grouped by creation month</p>
                </div>
              </div>

              <div className="chart-legend">
                <span>
                  <i className="legend-income" /> Invoiced
                </span>
              </div>

              <div className="chart-container">
                {loading ? (
                  <div style={chartStateStyle}>
                    Loading invoice activity...
                  </div>
                ) : error ? (
                  <div style={chartStateStyle}>
                    Unable to load invoice activity.
                  </div>
                ) : !hasChartActivity ? (
                  <div style={chartStateStyle}>
                    No invoice activity in the last seven months. Create an
                    invoice to see your activity here.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient
                          id="incomeFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#39765A"
                            stopOpacity={0.2}
                          />
                          <stop
                            offset="95%"
                            stopColor="#39765A"
                            stopOpacity={0}
                          />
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
                        tickFormatter={(value) =>
                          `${currencySymbol}${Number(value).toLocaleString()}`
                        }
                      />

                      <Tooltip
                        formatter={(value) => [
                          formatAmount(Number(value), userCurrency),
                          "Invoiced",
                        ]}
                      />

                      <Area
                        type="monotone"
                        dataKey="invoiced"
                        name="Invoiced"
                        stroke="#39765A"
                        strokeWidth={2.5}
                        fill="url(#incomeFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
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
                      className={`insight-bullet ${item.type === "warning"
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

          {/* Recent invoices */}
          <section className="panel invoices-panel" id="recent-invoices">
            <div className="panel-heading invoice-heading">
              <div>
                <h3>Recent Invoices</h3>
                <p>Keep track of your latest transactions</p>
              </div>

              <div style={invoiceSearchWrapperStyle}>
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search invoices by invoice number, client, or status"
                  placeholder="Search invoices..."
                  value={invoiceSearchQuery}
                  onChange={(event) => setInvoiceSearchQuery(event.target.value)}
                  style={invoiceSearchInputStyle}
                />
                {invoiceSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setInvoiceSearchQuery("")}
                    aria-label="Clear invoice search"
                    title="Clear search"
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "#89948D",
                      cursor: "pointer",
                      padding: "2px 4px",
                      fontSize: "18px",
                      lineHeight: 1,
                      flexShrink: 0,
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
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
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "10px",
                            maxWidth: "320px",
                            margin: "0 auto",
                          }}
                        >
                          <div
                            aria-hidden="true"
                            style={{
                              width: "46px",
                              height: "46px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: "14px",
                              background: "#EAF2EC",
                              color: "#39765A",
                            }}
                          >
                            <FileText size={22} />
                          </div>
                          <strong style={{ color: "#315C49", fontSize: "14px" }}>
                            No invoices yet
                          </strong>
                          <span>
                            Create your first invoice to start tracking payments
                            and viewing your business activity.
                          </span>
                          <button
                            type="button"
                            onClick={openInvoiceModal}
                            style={{
                              ...submitButtonStyle,
                              flex: "none",
                              padding: "9px 14px",
                              fontSize: "12px",
                              marginTop: "4px",
                            }}
                          >
                            <Plus size={15} /> Create your first invoice
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={tableStateStyle}>
                        No invoices match &quot;{invoiceSearchQuery}&quot;.
                        Try another client name, invoice number, or status.
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map((invoice) => {
                      const status = invoice.status || "Pending";
                      const menuId =
                        invoice._id || invoice.invoiceNumber;

                      return (
                        <tr key={menuId}>
                          <td className="invoice-id">
                            {invoice.invoiceNumber}
                          </td>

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
                            <div style={invoiceMenuWrapperStyle}>
                              <button
                                className="more-btn"
                                type="button"
                                aria-label={`Options for invoice ${invoice.invoiceNumber}`}
                                aria-expanded={activeInvoiceMenu === menuId}
                                onClick={() =>
                                  setActiveInvoiceMenu((current) =>
                                    current === menuId ? null : menuId
                                  )
                                }
                              >
                                <MoreHorizontal size={19} />
                              </button>

                              {activeInvoiceMenu === menuId && (
                                <div
                                  role="menu"
                                  aria-label="Invoice actions"
                                  style={invoiceMenuStyle}
                                >
                                  <button
                                    type="button"
                                    role="menuitem"
                                    style={invoiceMenuItemStyle}
                                    onClick={() => openEditInvoice(invoice)}
                                  >
                                    <Pencil size={15} />
                                    Edit Invoice
                                  </button>
                                </div>
                              )}
                            </div>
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
                    : invoiceSearchQuery.trim()
                      ? `Showing ${filteredInvoices.length} of ${invoices.length} invoices`
                      : `Showing ${invoices.length} ${invoices.length === 1 ? "invoice" : "invoices"
                      }`}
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

      {/* AI Insights modal */}
      {showInsightsModal && (
        <div
          style={modalOverlayStyle}
          onClick={() => setShowInsightsModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="insights-modal-title"
            style={insightsModalStyle}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={modalHeaderStyle}>
              <div>
                <div style={modalEyebrowStyle}>
                  <Sparkles size={15} /> AI INSIGHTS
                </div>

                <h2 id="insights-modal-title" style={modalTitleStyle}>
                  Invoice Financial Analysis
                </h2>

                <p style={modalSubtitleStyle}>
                  {insights?.analyzedAt
                    ? `Deterministic analysis as of ${formatDueDate(
                      insights.analyzedAt
                    )}`
                    : "Live payment trends, overdue alerts, and cash-flow observations."}
                </p>
              </div>

              <button
                type="button"
                aria-label="Close insights"
                onClick={() => setShowInsightsModal(false)}
                style={closeModalButtonStyle}
              >
                ×
              </button>
            </div>

            {insightsLoading ? (
              <div style={modalMessageStyle}>Analyzing your invoices...</div>
            ) : insightsError ? (
              <div style={insightsErrorStyle}>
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
              <div style={modalMessageStyle}>
                No analysis data available yet.
              </div>
            ) : (
              <>
                <div style={insightMetricsGridStyle}>
                  <div style={insightMetricCardStyle}>
                    <span style={insightMetricLabelStyle}>Total Invoiced</span>
                    <strong style={insightMetricValueStyle}>
                      {formatAmount(
                        insights.totalInvoicedAmount,
                        userCurrency
                      )}
                    </strong>
                    <small style={insightMetricSubStyle}>
                      {insights.totalInvoiceCount}{" "}
                      {insights.totalInvoiceCount === 1
                        ? "invoice"
                        : "invoices"}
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

                <div style={modalSectionStyle}>
                  <h3 style={insightSectionTitleStyle}>
                    Payment Status Distribution
                  </h3>

                  <div style={statusGridStyle}>
                    {["Paid", "Pending", "Overdue"].map((statusKey) => {
                      const entry = insights.statusDistribution?.[
                        statusKey
                      ] || {
                        count: 0,
                        amount: 0,
                      };

                      return (
                        <div key={statusKey} style={statusCardStyle}>
                          <span className={`status ${statusKey.toLowerCase()}`}>
                            {statusKey}
                          </span>

                          <div style={statusAmountStyle}>
                            {formatAmount(entry.amount, userCurrency)}
                          </div>

                          <div style={statusCountStyle}>
                            {entry.count}{" "}
                            {entry.count === 1 ? "invoice" : "invoices"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div style={modalSectionStyle}>
                  <h3 style={insightSectionTitleStyle}>
                    Key Financial Observations
                  </h3>

                  <div style={{ display: "grid", gap: "10px" }}>
                    {(insights.observations || []).map((item, index) => (
                      <div
                        key={`modal-${item.title}-${index}`}
                        style={observationCardStyle}
                      >
                        <div
                          className={`insight-bullet ${item.type === "warning"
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
                          <strong style={observationTitleStyle}>
                            {item.title}
                          </strong>

                          <p style={observationTextStyle}>{item.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={modalSectionStyle}>
                  <h3 style={insightSectionTitleStyle}>
                    Follow-Up Recommendations
                  </h3>

                  {!insights.followUpRecommendations?.length ? (
                    <div style={noFollowUpsStyle}>
                      No urgent payment follow-ups needed right now.
                    </div>
                  ) : (
                    <div style={{ display: "grid", gap: "10px" }}>
                      {insights.followUpRecommendations.map((rec) => (
                        <div
                          key={`${rec.invoiceNumber}-${rec.priority}`}
                          style={recommendationCardStyle}
                        >
                          <div>
                            <div style={recommendationHeaderStyle}>
                              <strong style={recommendationInvoiceStyle}>
                                {rec.invoiceNumber}
                              </strong>

                              <span style={recommendationClientStyle}>
                                {rec.clientName}
                              </span>

                              <span style={recommendationDateStyle}>
                                Due {formatDueDate(rec.dueDate)}
                              </span>
                            </div>

                            <p style={recommendationTextStyle}>
                              {rec.reason}
                            </p>
                          </div>

                          <span
                            style={{
                              ...priorityBadgeStyle,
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

            <div style={modalActionsStyle}>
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

      {/* Create Invoice modal */}
      {showInvoiceModal && (
        <div style={modalOverlayStyle} onClick={closeInvoiceModal}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="invoice-modal-title"
            style={invoiceModalStyle}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={modalHeaderStyle}>
              <div>
                <h2 id="invoice-modal-title" style={modalTitleStyle}>
                  Create Invoice
                </h2>

                <p style={modalSubtitleStyle}>
                  Enter the details for your new invoice.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close form"
                onClick={closeInvoiceModal}
                disabled={isSubmitting}
                style={closeModalButtonStyle}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateInvoice}>
              {formError && (
                <div role="alert" style={formErrorStyle}>
                  {formError}
                </div>
              )}

              <div style={formFieldStyle}>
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

              <div style={formFieldStyle}>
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

              <div style={{ ...formFieldStyle, marginBottom: "25px" }}>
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

      {/* Edit Invoice modal */}
      {showEditInvoiceModal && editingInvoice && (
        <div
          style={modalOverlayStyle}
          onClick={closeEditInvoiceModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-invoice-modal-title"
            style={{
              ...invoiceModalStyle,
              maxHeight: "90vh",
              overflowY: "auto",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={modalHeaderStyle}>
              <div>
                <h2 id="edit-invoice-modal-title" style={modalTitleStyle}>
                  Edit Invoice
                </h2>

                <p style={modalSubtitleStyle}>
                  Update the details for {editingInvoice.invoiceNumber}.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close edit form"
                onClick={closeEditInvoiceModal}
                disabled={isUpdatingInvoice}
                style={closeModalButtonStyle}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdateInvoice}>
              {editInvoiceError && (
                <div role="alert" style={formErrorStyle}>
                  {editInvoiceError}
                </div>
              )}

              <div style={formFieldStyle}>
                <label htmlFor="edit-clientName" style={labelStyle}>
                  Client Name
                </label>

                <input
                  id="edit-clientName"
                  name="clientName"
                  type="text"
                  placeholder="Enter client or company name"
                  value={editFormData.clientName}
                  onChange={handleEditInputChange}
                  disabled={isUpdatingInvoice}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={formFieldStyle}>
                <label htmlFor="edit-amount" style={labelStyle}>
                  Invoice Amount ({currencySymbol})
                </label>

                <input
                  id="edit-amount"
                  name="amount"
                  type="number"
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  value={editFormData.amount}
                  onChange={handleEditInputChange}
                  disabled={isUpdatingInvoice}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={formFieldStyle}>
                <label htmlFor="edit-dueDate" style={labelStyle}>
                  Due Date
                </label>

                <input
                  id="edit-dueDate"
                  name="dueDate"
                  type="date"
                  value={editFormData.dueDate}
                  onChange={handleEditInputChange}
                  disabled={isUpdatingInvoice}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ ...formFieldStyle, marginBottom: "25px" }}>
                <label htmlFor="edit-status" style={labelStyle}>
                  Payment Status
                </label>

                <select
                  id="edit-status"
                  name="status"
                  value={editFormData.status}
                  onChange={handleEditInputChange}
                  disabled={isUpdatingInvoice}
                  required
                  style={inputStyle}
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="button"
                  onClick={closeEditInvoiceModal}
                  disabled={isUpdatingInvoice}
                  style={{
                    ...cancelButtonStyle,
                    cursor: isUpdatingInvoice ? "not-allowed" : "pointer",
                    opacity: isUpdatingInvoice ? 0.7 : 1,
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isUpdatingInvoice}
                  style={{
                    ...submitButtonStyle,
                    cursor: isUpdatingInvoice ? "not-allowed" : "pointer",
                    opacity: isUpdatingInvoice ? 0.7 : 1,
                  }}
                >
                  <Pencil size={16} />
                  {isUpdatingInvoice ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* Shared styles */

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

const chartStateStyle = {
  minHeight: "220px",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
  padding: "20px",
  color: "#89948D",
  fontSize: "13px",
};

const modalOverlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(25, 40, 32, 0.55)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "20px",
  zIndex: 1000,
};

const insightsModalStyle = {
  background: "#FFFFFF",
  width: "100%",
  maxWidth: "680px",
  maxHeight: "88vh",
  overflowY: "auto",
  padding: "28px",
  borderRadius: "16px",
  boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
};

const invoiceModalStyle = {
  background: "#FFFFFF",
  width: "100%",
  maxWidth: "460px",
  padding: "30px",
  borderRadius: "16px",
  boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
};

const modalHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "20px",
};

const modalEyebrowStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  color: "#39765A",
  fontSize: "11px",
  fontWeight: 700,
  letterSpacing: "0.8px",
  marginBottom: "6px",
};

const modalTitleStyle = {
  margin: 0,
  color: "#263D32",
  fontSize: "22px",
};

const modalSubtitleStyle = {
  color: "#89948D",
  marginTop: "4px",
  marginBottom: 0,
  fontSize: "13px",
};

const closeModalButtonStyle = {
  border: "none",
  background: "#F1F4F1",
  borderRadius: "8px",
  width: "34px",
  height: "34px",
  cursor: "pointer",
  fontSize: "22px",
  color: "#52665A",
};

const modalMessageStyle = {
  padding: "36px 0",
  textAlign: "center",
  color: "#89948D",
  fontSize: "13px",
};

const insightsErrorStyle = {
  padding: "20px",
  borderRadius: "10px",
  background: "#FAECEA",
  color: "#C56D61",
  fontSize: "13px",
  textAlign: "center",
};

const insightMetricsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
  gap: "12px",
  marginBottom: "22px",
};

const modalSectionStyle = {
  marginBottom: "22px",
};

const statusGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: "10px",
};

const statusCardStyle = {
  padding: "12px",
  borderRadius: "10px",
  background: "#F8FAF8",
  border: "1px solid #EDF0ED",
};

const statusAmountStyle = {
  marginTop: "8px",
  fontSize: "15px",
  fontWeight: 700,
  color: "#263D32",
};

const statusCountStyle = {
  fontSize: "11px",
  color: "#89948D",
  marginTop: "2px",
};

const observationCardStyle = {
  display: "flex",
  gap: "10px",
  padding: "12px 14px",
  borderRadius: "10px",
  background: "#F8FAF8",
  border: "1px solid #EDF0ED",
};

const observationTitleStyle = {
  fontSize: "12px",
  color: "#263D32",
};

const observationTextStyle = {
  fontSize: "12px",
  color: "#68766B",
  marginTop: "3px",
  lineHeight: 1.5,
};

const noFollowUpsStyle = {
  padding: "14px",
  borderRadius: "10px",
  background: "#EAF4EB",
  color: "#39765A",
  fontSize: "12px",
  fontWeight: 500,
};

const recommendationCardStyle = {
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #EDF0ED",
  background: "#FFFFFF",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: "12px",
};

const recommendationHeaderStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  flexWrap: "wrap",
};

const recommendationInvoiceStyle = {
  fontSize: "12px",
  color: "#315E46",
};

const recommendationClientStyle = {
  fontSize: "12px",
  color: "#263D32",
  fontWeight: 600,
};

const recommendationDateStyle = {
  fontSize: "11px",
  color: "#89948D",
};

const recommendationTextStyle = {
  fontSize: "12px",
  color: "#68766B",
  marginTop: "4px",
  lineHeight: 1.45,
};

const priorityBadgeStyle = {
  padding: "4px 8px",
  borderRadius: "20px",
  fontSize: "10px",
  fontWeight: 700,
  whiteSpace: "nowrap",
};

const modalActionsStyle = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "10px",
  marginTop: "8px",
};

const formErrorStyle = {
  marginBottom: "18px",
  padding: "10px 12px",
  borderRadius: "8px",
  background: "#FAECEA",
  color: "#C56D61",
  fontSize: "13px",
  fontWeight: 500,
};

const formFieldStyle = {
  marginBottom: "18px",
};

// Recent invoice search styles
const invoiceSearchWrapperStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  width: "min(100%, 260px)",
  padding: "9px 12px",
  border: "1px solid #DDE5DE",
  borderRadius: "8px",
  background: "#FFFFFF",
  color: "#89948D",
};

const invoiceSearchInputStyle = {
  width: "100%",
  minWidth: 0,
  border: "none",
  outline: "none",
  background: "transparent",
  color: "#263D32",
  fontSize: "13px",
};

// Three-dot invoice menu styles
const invoiceMenuWrapperStyle = {
  position: "relative",
  display: "inline-block",
};

const invoiceMenuStyle = {
  position: "absolute",
  right: 0,
  top: "calc(100% + 6px)",
  zIndex: 100,
  minWidth: "155px",
  background: "#FFFFFF",
  border: "1px solid #E5EBE5",
  borderRadius: "8px",
  padding: "6px",
  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
};

const invoiceMenuItemStyle = {
  width: "100%",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "9px 10px",
  border: "none",
  borderRadius: "6px",
  background: "#FFFFFF",
  color: "#315C49",
  cursor: "pointer",
  fontSize: "13px",
  textAlign: "left",
};

export default DashboardPage;