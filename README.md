# ⚡ Resumify.AI — Enterprise MERN + Groq LLM Resume & ATS Optimization Suite

A high-performance, full-stack **MERN** application designed for job seekers targeting **Software Engineering (SDE)** and technical roles. Built with **React 19**, **Express**, **MongoDB**, and **Groq LLM SDK** (`llama-3.3-70b-versatile`).

Features real-time **ATS scoring**, **Job Description keyword matching**, **STAR-method bullet point rewriting**, **AI cover letter synthesis**, and high-fidelity **A4 PDF export**.

![React 19](https://img.shields.io/badge/React-19-blue?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js)
![Express](https://img.shields.io/badge/Express-5.x-lightgrey?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-brightgreen?logo=mongodb)
![Groq AI](https://img.shields.io/badge/Groq_SDK-Llama--3.3--70B-purple)
![Jest](https://img.shields.io/badge/Testing-Jest_%26_Supertest-red?logo=jest)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 📐 System Architecture

```mermaid
graph TD
    Client["React 19 Frontend Client (Port 3000)"]
    API["Express 5 REST API Gateway (Port 4000)"]
    AuthMiddleware["JWT Auth & Input Validation"]
    RateLimiter["Express Rate Limiter (AI Abuse Guard)"]
    DB[(MongoDB Database)]
    GroqLLM["Groq API Engine (Llama-3.3-70B Model)"]

    Client -->|Axios API Client + JWT| API
    API --> AuthMiddleware
    AuthMiddleware --> RateLimiter
    RateLimiter -->|Mongoose ODM| DB
    RateLimiter -->|Structured Prompts & Safe JSON Parsing| GroqLLM
```

---

## ✨ Key Technical Highlights & SDE Differentiators

### 🤖 1. Advanced Groq AI Engine (`/api/ai`)
- **ATS Resume Audit & Scoring**: Evaluates overall resume strength (0-100), ATS readability score, impact score, missing technical keywords, and actionable fix suggestions per section.
- **Job Description (JD) Keyword Matcher**: Paste target JDs to compute match percentages, identify missing technical/soft skills, and receive targeted optimization advice.
- **STAR Bullet Rewriter**: Transforms basic experience statements into metric-driven, action-verb heavy bullets.
- **Cover Letter Synthesizer**: Generates tailored, 3-paragraph cover letters matching candidate experience directly to job descriptions.

### 🛡️ 2. Security & API Resiliency
- **Input Validation**: Sanitizes signup, login, and resume payloads using `express-validator`.
- **API Abuse Protection**: Enforces rate limiting (`express-rate-limit`) on AI routes (50 req / 15 mins).
- **Network Resilience**: Centralized `apiClient` with dynamic fallback base URL and automatic JWT authorization interceptors.
- **Robust LLM JSON Parser**: Custom regex JSON repair utility to gracefully parse Groq SDK responses even when wrapped in markdown code fences.

### 🧪 3. Automated Testing Suite
- Backend integration testing configured with **Jest** and **Supertest** (`npm test`), validating authorization guards, input validation failures, and database route handlers.

---

## 🔌 REST API Documentation

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Validation Guards |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Registers new candidate account | Email format, min 6 char password |
| `POST` | `/api/auth/login` | Authenticates user & returns JWT | Email format, valid credentials |

### Resume Operations (`/api/resume`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/resume` | Retrieves all candidate resumes | Yes (JWT) |
| `GET` | `/api/resume/:id` | Fetch specific resume by ID | Yes (JWT) |
| `POST` | `/api/resume` | Create new resume document | Yes (JWT) |
| `PUT` | `/api/resume/:id` | Update existing resume document | Yes (JWT) |
| `DELETE` | `/api/resume/:id` | Delete resume document | Yes (JWT) |

### AI Suite (`/api/ai`)
| Method | Endpoint | Description | Auth & Rate Limited |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/ai/suggest` | Runs ATS Resume Health audit | Yes |
| `POST` | `/api/ai/match-jd` | Compares resume to target Job Description | Yes |
| `POST` | `/api/ai/rewrite-bullet` | Rewrites experience bullet using STAR method | Yes |
| `POST` | `/api/ai/cover-letter` | Synthesizes custom cover letter | Yes |

---

## ⚙️ Local Development Quick-Start

### Prerequisites
- **Node.js**: v18.x or higher
- **MongoDB**: Local MongoDB instance running on `mongodb://localhost:27017` (or MongoDB Atlas URI)
- **Groq API Key**: Free API key from [Groq Console](https://console.groq.com/)

### 1. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file inside `backend/`:
```env
PORT=4000
MONGODB_URI=mongodb://localhost:27017/ai-resume-builder
JWT_SECRET=your_jwt_secret_key_here
GROQ_API_KEY=gsk_your_groq_api_key_here
NODE_ENV=development
```

Start backend development server:
```bash
npm run dev
# Server will run on http://localhost:4000
```

Run automated Jest test suite:
```bash
npm test
```

### 2. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
npm start
# Client app will launch on http://localhost:3000
```

---

## 🎨 Design & UI Architecture

- **Visual Tokens**: Custom glassmorphism overlays, modern dark theme background, Plus Jakarta Sans font stack.
- **Real-Time Live Preview**: Side-by-side editing with instant live DOM rendering across Modern, Classic, and Corporate templates.
- **Clean PDF Export**: Native window print styling formatted for standard A4 paper size without unwanted element splitting.

---

## 👤 Author & Portfolio Showcase

Developed by **Adithya** — Full Stack Software Engineer.
- **GitHub**: [@Adithya181](https://github.com/Adithya181)
- **Project Repository**: [GitHub — AI Resume Builder](https://github.com/Adithya181/ai-resume-builder)

---

## 📄 License
MIT License © 2026 Adithya.
