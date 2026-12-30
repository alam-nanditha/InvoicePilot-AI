# InvoicePilot-AI

**AI-Powered Invoice Management and Financial Insights Platform**

InvoicePilot-AI is a full-stack web application that simplifies invoice management through secure authentication, invoice tracking, and AI-powered financial analysis. It provides users with a centralized dashboard to manage invoices, monitor payment statuses, and gain insights into their financial activity.

## Live Application

| Component | Link |
|---|---|
| Frontend | https://invoice-pilot-ai.vercel.app/ |
| Backend API | https://invoicepilot-backend-8ds8.onrender.com |
| AI Service | https://invoicepilot-ai-r64h.onrender.com |

## Key Features

- **Authentication and Authorization:** Secure registration and login using JWT authentication and bcrypt password hashing.
- **Invoice Management:** Create, view, edit, and manage invoices.
- **Invoice Search:** Search recent invoices using invoice numbers, client names, and payment statuses.
- **Payment Tracking:** Monitor invoices through Pending, Paid, and Overdue statuses.
- **Dashboard:** View financial summaries and invoice activity.
- **AI-Powered Insights:** Analyze invoice information to identify outstanding payments and understand cash flow.
- **Profile and Settings:** Manage user and business preferences.
- **Data Isolation:** Restrict invoice access to authenticated users and their own records.
- **Responsive Design:** Access the application through different screen sizes.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| AI Service | Python, FastAPI |
| Data Visualization | Recharts |
| Deployment | Vercel, Render |

## System Architecture

The application follows a modular architecture with three main components:

1. **Frontend:** Handles the user interface, dashboard, and interactions.
2. **Backend:** Manages authentication, invoice operations, API requests, and database communication.
3. **AI Service:** Provides AI-powered analysis through a separate Python-based service.

### Project Structure

```text
InvoicePilot-AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── services/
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

## Getting Started

### Prerequisites

- Node.js and npm
- Python
- MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/alam-nanditha/InvoicePilot-AI.git
cd InvoicePilot-AI
```

### 2. Set Up the Backend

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

### 3. Set Up the Frontend

Open a separate terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

### 4. Set Up the AI Service

Open another terminal:

```bash
cd ai-service
python -m venv .venv
```

Activate the virtual environment on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the AI service:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## Environment Configuration

Configure the required environment variables separately for each service.

- Keep database credentials, JWT secrets, and other sensitive values in environment files.
- Never commit `.env` files or expose credentials publicly.
- Use example environment files as templates where available.

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **AI Service:** Render
- **Database:** MongoDB Atlas

## Project Objective

InvoicePilot-AI aims to make invoice management more organized and accessible by combining full-stack web development with AI-powered financial analysis. The project demonstrates the integration of frontend development, backend APIs, database management, authentication, and an independent AI service.

## Author

**Nanditha Alam**

GitHub: [alam-nanditha](https://github.com/alam-nanditha)

---

*Developed as a full-stack project using React, Node.js, MongoDB, and Python.*