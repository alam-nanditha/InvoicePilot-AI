
import { useState } from "react";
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
  Menu
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import "./App.css";

const chartData = [
  { month: "Jan", income: 18000, expenses: 9000 },
  { month: "Feb", income: 25000, expenses: 12000 },
  { month: "Mar", income: 22000, expenses: 14000 },
  { month: "Apr", income: 35000, expenses: 16000 },
  { month: "May", income: 30000, expenses: 18000 },
  { month: "Jun", income: 45000, expenses: 21000 },
  { month: "Jul", income: 52000, expenses: 25000 }
];

const initialInvoices = [
  { id: "INV-2026-001", client: "Acme Technologies", dueDate: "Dec 20, 2026", amount: "₹24,500", status: "Paid", initials: "AT" },
  { id: "INV-2026-002", client: "Bright Solutions", dueDate: "Dec 19, 2026", amount: "₹18,000", status: "Pending", initials: "BS" },
  { id: "INV-2026-003", client: "Nova Enterprises", dueDate: "Dec 17, 2026", amount: "₹32,500", status: "Overdue", initials: "NE" },
  { id: "INV-2026-004", client: "Pixel Studios", dueDate: "Dec 15, 2026", amount: "₹12,800", status: "Paid", initials: "PS" }
];

function App() {
  const [invoices, setInvoices] = useState(initialInvoices);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const [formData, setFormData] = useState({
    client: "",
    amount: "",
    dueDate: ""
  });

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleCreateInvoice = (event) => {
    event.preventDefault();

    const nextNumber = invoices.length + 1;
    const invoiceId = `INV-2026-${String(nextNumber).padStart(3, "0")}`;

    const initials = formData.client
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join("");

    const formattedDate = new Date(
      `${formData.dueDate}T00:00:00`
    ).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

    const newInvoice = {
      id: invoiceId,
      client: formData.client.trim(),
      dueDate: formattedDate,
      amount: `₹${Number(formData.amount).toLocaleString("en-IN")}`,
      status: "Pending",
      initials
    };

    setInvoices((previous) => [newInvoice, ...previous]);

    setFormData({
      client: "",
      amount: "",
      dueDate: ""
    });

    setShowInvoiceModal(false);
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><FileText size={22} /></div>
          <span>InvoicePilot<span className="brand-dot">.</span></span>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">IP</div>
          <div>
            <strong>My Workspace</strong>
            <small>Business account</small>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav className="nav-menu">
          <a className="nav-item active"><LayoutDashboard size={19} /> Dashboard</a>
          <a className="nav-item"><FileText size={19} /> Invoices</a>
          <a className="nav-item"><Users size={19} /> Clients</a>
          <a className="nav-item"><ChartNoAxesCombined size={19} /> Analytics</a>
        </nav>

        <p className="nav-label settings-label">PREFERENCES</p>
        <nav className="nav-menu">
          <a className="nav-item"><Settings size={19} /> Settings</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="ai-card">
            <div className="ai-heading"><Sparkles size={17} /> AI Assistant</div>
            <p>Let AI help you manage invoices smarter.</p>
            <button>Explore AI features <ArrowUpRight size={14} /></button>
          </div>
          <div className="profile">
            <div className="profile-avatar">NA</div>
            <div className="profile-info">
              <strong>Admin User</strong>
              <small>Administrator</small>
            </div>
            <MoreHorizontal size={20} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand"><Menu size={21} /> InvoicePilot</div>
          <div className="breadcrumb">Workspace / <strong>Dashboard</strong></div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
              <span>⌘ K</span>
            </div>
            <button className="notification"><Bell size={19} /><i /></button>
            <div className="top-avatar">NA</div>
          </div>
        </header>

        <div className="dashboard">
          <section className="welcome-row">
            <div>
              <p className="date-text">TUESDAY, DECEMBER 23, 2026</p>
              <h1>Good evening, Admin <span>✦</span></h1>
              <p className="welcome-subtitle">Here's what's happening with your business today.</p>
            </div>

            <button
              className="primary-btn"
              onClick={() => setShowInvoiceModal(true)}
            >
              <Plus size={18} /> Create Invoice
            </button>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top"><span>Total Revenue</span><div className="stat-icon green"><Wallet size={19} /></div></div>
              <h2>₹1,24,500</h2>
              <div className="stat-footer positive"><ArrowUpRight size={15} /> 12.8% <span>vs last month</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Paid Invoices</span><div className="stat-icon blue"><CircleCheck size={19} /></div></div>
              <h2>48</h2>
              <div className="stat-footer positive"><ArrowUpRight size={15} /> 8.2% <span>vs last month</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Pending Payments</span><div className="stat-icon orange"><Clock size={19} /></div></div>
              <h2>₹32,800</h2>
              <div className="stat-footer negative"><ArrowDownRight size={15} /> 3.4% <span>vs last month</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Overdue Invoices</span><div className="stat-icon red"><CircleAlert size={19} /></div></div>
              <h2>06</h2>
              <div className="stat-footer neutral">Requires your attention</div>
            </div>
          </section>

          <section className="middle-grid">
            <div className="panel revenue-panel">
              <div className="panel-heading">
                <div><h3>Revenue Overview</h3><p>Track your income and expenses</p></div>
                <select defaultValue="7 months"><option>7 months</option><option>12 months</option></select>
              </div>
              <div className="chart-legend">
                <span><i className="legend-income" /> Income</span>
                <span><i className="legend-expense" /> Expenses</span>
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
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EDF0ED" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#89948D", fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "#89948D", fontSize: 12 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="income" stroke="#39765A" strokeWidth={2.5} fill="url(#incomeFill)" />
                    <Area type="monotone" dataKey="expenses" stroke="#E8A45C" strokeWidth={2} fill="url(#expenseFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel ai-insights">
              <div className="insight-title"><div><Sparkles size={18} /></div><span>AI INSIGHTS</span></div>
              <h3>Your business at a glance</h3>
              <p className="insight-description">Here are some observations about your recent invoice activity.</p>
              <div className="insight-item">
                <div className="insight-bullet green-bullet" />
                <div><strong>Revenue is growing</strong><p>Your revenue has increased by 12.8% compared to last month.</p></div>
              </div>
              <div className="insight-item">
                <div className="insight-bullet orange-bullet" />
                <div><strong>Payment follow-up needed</strong><p>You have 6 overdue invoices that may need attention.</p></div>
              </div>
              <button className="insight-btn">View AI insights <ArrowUpRight size={15} /></button>
            </div>
          </section>

          <section className="panel invoices-panel">
            <div className="panel-heading invoice-heading">
              <div><h3>Recent Invoices</h3><p>Keep track of your latest transactions</p></div>
              <button className="view-all">View all <ArrowUpRight size={15} /></button>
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
                  {invoices.map((invoice) => (
                    <tr key={invoice.id}>
                      <td className="invoice-id">{invoice.id}</td>
                      <td>
                        <div className="client-cell">
                          <div className="client-avatar">{invoice.initials}</div>
                          {invoice.client}
                        </div>
                      </td>
                      <td>{invoice.dueDate}</td>
                      <td className="amount-cell">{invoice.amount}</td>
                      <td>
                        <span className={`status ${invoice.status.toLowerCase()}`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td><button className="more-btn"><MoreHorizontal size={19} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>Showing {invoices.length} invoices</span>
              <button><Download size={15} /> Export</button>
            </div>
          </section>

          <footer className="footer">© 2026 InvoicePilot AI. Built for smarter business management.</footer>
        </div>
      </main>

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
            zIndex: 1000
          }}
          onClick={() => setShowInvoiceModal(false)}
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
              boxShadow: "0 20px 60px rgba(0,0,0,0.18)"
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "24px"
            }}>
              <div>
                <h2 id="invoice-modal-title" style={{
                  margin: 0,
                  color: "#263D32",
                  fontSize: "23px"
                }}>
                  Create Invoice
                </h2>
                <p style={{ color: "#89948D", marginBottom: 0, fontSize: "14px" }}>
                  Enter the details for your new invoice.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close form"
                onClick={() => setShowInvoiceModal(false)}
                style={{
                  border: "none",
                  background: "#F1F4F1",
                  borderRadius: "8px",
                  width: "34px",
                  height: "34px",
                  cursor: "pointer",
                  fontSize: "22px",
                  color: "#52665A"
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateInvoice}>
              <div style={{ marginBottom: "18px" }}>
                <label htmlFor="client" style={labelStyle}>Client Name</label>
                <input
                  id="client"
                  name="client"
                  type="text"
                  placeholder="Enter client or company name"
                  value={formData.client}
                  onChange={handleInputChange}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: "18px" }}>
                <label htmlFor="amount" style={labelStyle}>Invoice Amount (₹)</label>
                <input
                  id="amount"
                  name="amount"
                  type="number"
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  value={formData.amount}
                  onChange={handleInputChange}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: "25px" }}>
                <label htmlFor="dueDate" style={labelStyle}>Due Date</label>
                <input
                  id="dueDate"
                  name="dueDate"
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={formData.dueDate}
                  onChange={handleInputChange}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="button"
                  onClick={() => setShowInvoiceModal(false)}
                  style={cancelButtonStyle}
                >
                  Cancel
                </button>

                <button type="submit" style={submitButtonStyle}>
                  <Plus size={17} /> Create Invoice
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
  fontWeight: 600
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
  background: "#FFFFFF"
};

const cancelButtonStyle = {
  flex: 1,
  padding: "12px",
  border: "1px solid #DDE5DE",
  borderRadius: "8px",
  background: "#FFFFFF",
  color: "#52665A",
  cursor: "pointer",
  fontWeight: 600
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
  gap: "7px"
};

export default App;
