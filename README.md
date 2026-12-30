# InvoicePilot-AI

**Smart Invoice Management with AI-Powered Financial Insights**

InvoicePilot-AI is a full-stack invoice management application designed to help users create, manage, edit, and track invoices while gaining useful financial insights through AI-powered analysis.

## 🌐 Live Demo

- **Frontend:** https://invoice-pilot-ai.vercel.app/
- **Backend:** https://invoicepilot-backend-8ds8.onrender.com
- **AI Service:** https://invoicepilot-ai-r64h.onrender.com

## ✨ Features

- **Secure Authentication:** User registration, login, JWT-based authentication, and protected routes.
- **Invoice Management:** Create, view, edit, and manage invoices with an organized workflow.
- **Edit Invoice:** Update invoice details, including client information, amount, due date, and payment status.
- **Personalized Dashboard:** Monitor invoice activity and financial summaries.
- **AI-Powered Insights:** Analyze invoice data to identify pending payments, overdue invoices, and upcoming cash flow.
- **Payment Status Tracking:** Track invoices using Pending, Paid, and Overdue statuses.
- **Settings & Profile:** Manage personal and business preferences.
- **Data Isolation:** Users can access only their own invoices through authenticated backend queries.
- **Responsive Interface:** Clean interface designed for different screen sizes.

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| AI Service | Python, FastAPI |
| Charts | Recharts |
| Deployment | Vercel, Render |

## 🏗️ Project Architecture

```text
InvoicePilot-AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── ...
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   └── services/
│   └── package.json
│
└── ai-service/
    ├── app/
    └── requirements.txt
```

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/alam-nanditha/InvoicePilot-AI.git
cd InvoicePilot-AI
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
AI_SERVICE_URL=http://127.0.0.1:8000
```

Start the backend:

```bash
npm run dev
```

### 3. Configure the Frontend

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

### 4. Configure the AI Service

Create and activate a Python virtual environment:

```bash
cd ai-service
python -m venv .venv
```

On Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies and start the service:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## 🔐 Environment Variables

Keep all credentials and connection strings in environment files. Never commit `.env` files or expose secrets in source code.

Use `.env.example` files as configuration templates where available.

## 🚀 Deployment

- Frontend deployed using Vercel.
- Backend deployed using Render.
- AI service deployed using Render.
- MongoDB Atlas used for cloud database hosting.

## 🎯 Project Objective

The goal of InvoicePilot-AI is to simplify invoice management by combining secure full-stack application development with automated financial data analysis. It provides an organized platform for managing invoices, tracking payment statuses, and understanding invoice-related financial activity.

## 👩‍💻 Author

**Nanditha Alam**

GitHub: [alam-nanditha](https://github.com/alam-nanditha)

---

*Built with React, Node.js, MongoDB, and Python.*
### 🔎 Recent Invoice Search

Easily find invoices from the dashboard using the Recent Invoices search feature.

**Search supports:**
- Client names
- Invoice numbers
- Invoice statuses (Paid, Pending, Overdue)
- Case-insensitive matching
- Helpful messages when no invoices match the search

This makes invoice management faster and more convenient.
## 🔄 Invoice Lifecycle

InvoicePilot-AI supports the complete invoice management workflow:

1. **Create:** Generate invoices by entering client and payment details.
2. **Review:** View invoice information from the dashboard.
3. **Update:** Edit invoice details whenever changes are required.
4. **Track:** Monitor payment statuses such as Pending, Paid, and Overdue.
5. **Analyze:** Use AI-powered insights to understand outstanding payments and cash flow patterns.

This workflow helps keep invoice records organized and makes payment tracking easier.