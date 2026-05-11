# 📄 AI Resume Builder

A full-stack AI-powered resume builder built with the MERN stack. Create professional resumes with live preview, AI suggestions,and instant PDF download.

![MERN Stack](https://img.shields.io/badge/MERN-Stack-blue) ![Groq AI](https://img.shields.io/badge/Groq-AI-purple) ![License](https://img.shields.io/badge/license-MIT-green)

## 🚀 Live Demo
> Coming soon after deployment!

## ✨ Features
- 🤖 **AI Resume Analysis** — Resume score out of 100 + 5 AI suggestions powered by Groq
- 🎨 **3 Professional Templates** — Modern, Classic, and Professional
- 👁️ **Live Preview** — Resume updates in real time as you type
- ⬇️ **PDF Download** — Clean, ATS-friendly PDF in one click
- 💾 **Save to Cloud** — Resumes saved to MongoDB
- 📊 **Dashboard** — Manage multiple resumes
- 🔐 **Authentication** — Secure JWT-based login

## 🛠️ Tech Stack
| Frontend | Backend | AI |
|---|---|---|
| React.js | Node.js | Groq AI |
| Tailwind CSS | Express.js | llama-3.3-70b |
| React Router | MongoDB + Mongoose | - |
| Axios | JWT + bcryptjs | - |

## ⚙️ Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/Adithya181/ai-resume-builder.git
cd ai-resume-builder
```

### 2. Setup Backend
```bash
cd backend
npm install
```
Create `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/ai-resume-builder
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
PORT=4000
```
```bash
node server.js
```

### 3. Setup Frontend
```bash
cd frontend
npm install
npm start
```
Open `http://localhost:3000`

## 🤖 AI Features
Powered by **Groq llama-3.3-70b-versatile**:
- 📊 Resume Score (0-100)
- 💡 5 Improvement Suggestions
- ✅ Covers summary, experience, skills, projects

## 🔮 Future Plans
- [ ] Deploy online (Vercel + Railway)
- [ ] More resume templates
- [ ] AI-powered job matching
- [ ] Resume version history 

## 👨‍💻 Author
**Adithya** — [@Adithya181](https://github.com/Adithya181)

## 📄 License
MIT License

---
⭐ Star this repo if you found it helpful!
