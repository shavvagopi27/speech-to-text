# 🎙 TranscriptoAI — Full Stack

AI-powered speech-to-text SaaS. React + Node.js + MongoDB + OpenAI Whisper + Claude AI.

---

## 📁 Project Structure

```
transcriptoai/
├── frontend/                   # React app (Create React App)
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── UI.jsx          # Reusable: Button, Card, Input, Badge, etc.
│   │   │   ├── Sidebar.jsx     # App navigation sidebar
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.js  # Global auth state (JWT)
│   │   ├── hooks/
│   │   │   └── index.js        # useSpeechRecognition, useTranscripts, useFileUpload
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── HistoryPage.jsx
│   │   │   └── ProfilePage.jsx
│   │   ├── services/
│   │   │   └── api.js          # Axios + API helpers
│   │   ├── App.js              # Router + layout
│   │   ├── index.js
│   │   └── index.css
│   ├── .env
│   └── package.json
│
└── backend/                    # Express REST API
    ├── config/
    │   └── db.js               # MongoDB connection
    ├── controllers/
    │   ├── authController.js   # Register, login, profile, password reset
    │   └── transcriptController.js  # Upload, CRUD, AI, export
    ├── middleware/
    │   ├── auth.js             # JWT protect, requirePlan, generateToken
    │   └── index.js            # errorHandler, notFound, multer upload
    ├── models/
    │   ├── User.js             # User schema + bcrypt + methods
    │   └── Transcript.js       # Transcript schema + virtuals
    ├── routes/
    │   ├── auth.js
    │   └── transcripts.js
    ├── services/
    │   └── ai.js               # Whisper API, Claude API, PDF/DOCX export
    ├── uploads/                # Temp audio files (auto-created, gitignored)
    ├── server.js               # Express entry point
    ├── .env.example
    └── package.json
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)
- OpenAI API key (for Whisper)
- Anthropic API key (for Claude AI summaries)

---

### 1. Clone & install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

### 2. Configure environment variables

**Backend** — copy `.env.example` to `.env`:

```bash
cd backend
cp .env.example .env
```

Fill in your values:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/transcriptoai
JWT_SECRET=your_min_32_char_secret_here
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
CLIENT_URL=http://localhost:3000
```

**Frontend** — create `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

### 3. Set up MongoDB Atlas

1. Go to https://cloud.mongodb.com → create free cluster
2. Database Access → Add user with read/write permissions
3. Network Access → Allow `0.0.0.0/0` (or your IP)
4. Copy the connection string into `MONGODB_URI`

The app auto-creates all collections on first run.

---

### 4. Run locally

Open two terminals:

```bash
# Terminal 1 — Backend
cd backend
npm run dev        # nodemon auto-restarts on changes

# Terminal 2 — Frontend
cd frontend
npm start          # Opens http://localhost:3000
```

Check the backend: `http://localhost:5000/health`

---

## 🔑 API Reference

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| PUT | `/api/auth/profile` | ✅ | Update name/email |
| PUT | `/api/auth/password` | ✅ | Change password |
| POST | `/api/auth/forgot-password` | — | Send reset email |
| POST | `/api/auth/reset-password/:token` | — | Reset password |

### Transcripts

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/transcripts/upload` | ✅ | Upload audio → Whisper |
| POST | `/api/transcripts/live` | ✅ | Save live recording |
| GET | `/api/transcripts` | ✅ | List all (paginated, searchable) |
| GET | `/api/transcripts/:id` | ✅ | Get single |
| PUT | `/api/transcripts/:id` | ✅ | Update/edit |
| DELETE | `/api/transcripts/:id` | ✅ | Delete |
| POST | `/api/transcripts/:id/summarize` | ✅ | Claude AI analysis |
| GET | `/api/transcripts/:id/download?format=txt\|pdf\|docx` | ✅ | Export |

---

## 🌐 API Integration Details

### Whisper (file upload)
Files are uploaded via `multipart/form-data` to `/api/transcripts/upload`.
The backend streams the file to OpenAI's Whisper API and returns the transcript.
Max file size: 25MB (configurable via `MAX_FILE_SIZE_MB`).

### Web Speech API (live recording)
The browser's built-in `SpeechRecognition` API handles real-time transcription.
Chrome is required. The final transcript is saved via `/api/transcripts/live`.

### Claude AI (summaries)
Triggered by `POST /api/transcripts/:id/summarize`.
Claude returns JSON with: summary, keyPoints, actionItems, sentiment, language.

---

## 🚀 Deployment

### Frontend → Vercel

```bash
cd frontend
npm run build

# Install Vercel CLI
npm i -g vercel
vercel --prod
```

Set environment variable in Vercel dashboard:
```
REACT_APP_API_URL=https://your-backend.onrender.com/api
```

### Backend → Render

1. Go to https://render.com → New Web Service
2. Connect your GitHub repo, set root directory to `backend/`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add all environment variables from `.env`

### Database → MongoDB Atlas (already cloud-hosted)

---

## 📦 Key Dependencies

### Frontend
| Package | Purpose |
|---------|---------|
| `react-router-dom` | Client-side routing |
| `axios` | HTTP requests to backend |
| `framer-motion` | Animations |
| `react-icons` | Icon set |
| `react-hot-toast` | Toast notifications |

### Backend
| Package | Purpose |
|---------|---------|
| `express` | Web framework |
| `mongoose` | MongoDB ODM |
| `bcryptjs` | Password hashing |
| `jsonwebtoken` | JWT auth |
| `multer` | File upload handling |
| `openai` | Whisper API |
| `pdfkit` | PDF generation |
| `docx` | DOCX generation |
| `helmet` | Security headers |
| `express-rate-limit` | API rate limiting |
| `express-validator` | Input validation |

---

## 🔒 Security Features

- Passwords hashed with bcrypt (12 salt rounds)
- JWT tokens expire in 7 days
- Rate limiting: 100 req/15min globally, 10 req/15min on auth
- Helmet security headers
- Input validation on all routes
- File type and size validation on uploads
- Users can only access their own transcripts (userId scoping)
- Password reset tokens hashed with SHA-256, expire in 15 minutes

---

## 🧑‍💻 Development Tips

```bash
# Test the API with curl
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Test transcript upload
curl -X POST http://localhost:5000/api/transcripts/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "audio=@/path/to/file.mp3"
```

**Web Speech API note**: Only works in Chrome/Edge. Firefox does not support it.
Use the file upload feature for cross-browser compatibility.

---

## 📈 Upgrade Path

1. Add Stripe for subscription billing
2. Add Google OAuth via Passport.js
3. Add WebSocket (socket.io) for real-time streaming from server
4. Add Deepgram for faster real-time transcription
5. Add speaker diarization (AssemblyAI supports this)
6. Add Redis for session caching and rate limit storage
7. Add S3/Cloudinary for permanent audio file storage
