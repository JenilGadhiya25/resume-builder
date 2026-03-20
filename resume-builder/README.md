# ResumeAI - Full Stack AI Resume Builder

## Tech Stack
- **Frontend**: Next.js 14 + Tailwind CSS (Vercel)
- **Backend**: Node.js + Express (Render)
- **Database**: MongoDB
- **Auth**: JWT
- **AI**: OpenAI GPT-3.5
- **PDF**: Puppeteer

## Quick Start

### 1. Backend Setup
```bash
cd server
cp .env.example .env
# Fill in your MONGODB_URI, JWT_SECRET, OPENAI_API_KEY
# NOTE: Port 5001 is used (macOS reserves port 5000 for AirPlay)
npm install
npm run dev
```

### 2. Frontend Setup
```bash
cd client
cp .env.local.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5001/api  (already set)
npm install
npm run dev
```

### 3. Create Admin User
After registering, update your user role in MongoDB:
```js
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
```

## Pages
| Route | Description |
|-------|-------------|
| `/` | Home / Landing |
| `/login` | Login |
| `/register` | Register |
| `/dashboard` | Resume list |
| `/builder/[id]` | Resume builder |
| `/templates` | Template picker |
| `/preview/[id]` | Resume preview + ATS |
| `/profile` | Profile settings |
| `/profile/settings` | App settings |
| `/admin` | Admin panel |
| `/shared/[token]` | Public resume share |

## API Endpoints
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/resumes` - Get user resumes
- `POST /api/resumes` - Create resume
- `PUT /api/resumes/:id` - Update resume
- `DELETE /api/resumes/:id` - Delete resume
- `GET /api/resumes/:id/ats-score` - ATS check
- `POST /api/ai/summary` - Generate summary
- `POST /api/ai/skills` - Suggest skills
- `POST /api/ai/improve` - Improve description
- `POST /api/ai/feedback` - Resume feedback
- `POST /api/ai/match-jobs` - Job matching
- `GET /api/pdf/:id` - Download PDF
- `GET /api/admin/stats` - Admin stats
- `GET /api/admin/users` - Manage users

## Deployment
- **Frontend**: Push `client/` to Vercel, set `NEXT_PUBLIC_API_URL`
- **Backend**: Push `server/` to Render, set all env vars
