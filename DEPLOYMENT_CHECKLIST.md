# CBT App - Vercel Production Deployment Checklist

## ✅ Pre-Deployment (Completed)
- [x] Backend migrated to Vercel Serverless Functions (`api/`)
- [x] Firestore integration with Firebase Admin SDK
- [x] 18 API endpoints created
- [x] `vercel.json` configured for serverless functions
- [x] Dependencies: `firebase-admin`, `@vercel/node` added
- [x] Production build verified (`npm run build` success)
- [x] Git repository initialized and committed

## 🔧 Required: Push to Git & Deploy

### 1. Push to GitHub
```bash
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git branch -M main
git push -u origin main
```

### 2. Firebase Service Account Setup
1. Firebase Console → Project Settings → Service Accounts
2. Generate New Private Key → Save as JSON
3. Extract values for Vercel env vars

### 3. Vercel Environment Variables
| Variable | Source | Required |
|----------|--------|----------|
| `FIREBASE_PROJECT_ID` | Firebase config / `firebase-applet-config.json` | Yes |
| `FIREBASE_CLIENT_EMAIL` | Service Account JSON `client_email` | Yes |
| `FIREBASE_PRIVATE_KEY` | Service Account JSON `private_key` (with literal `\n`) | Yes |
| `GEMINI_API_KEY` | Google AI Studio (https://aistudio.google.com/apikey) | Yes |

### 4. Deploy on Vercel
1. https://vercel.com/new → Import Git Repository
2. Framework: Vite (auto-detect)
3. Add Environment Variables (from step 3)
4. Deploy

## 🧪 Post-Deploy Verification

### Test Endpoints
```bash
# Settings (should return seeded settings)
curl https://<your-app>.vercel.app/api/sync/settings

# Exams (should return seeded exams)
curl https://<your-app>.vercel.app/api/sync/exams

# TTS (POST with JSON body)
curl -X POST https://<your-app>.vercel.app/api/tts \
  -H "Content-Type: application/json" \
  -d '{"text":"Halo, ini test TTS","voice":"2761-Indigo"}'

# Generate Question AI (POST)
curl -X POST https://<your-app>.vercel.app/api/generate-question-ai \
  -H "Content-Type: application/json" \
  -d '{"subject":"matematika","topic":"Persamaan Linier","difficulty":"sedang","questionType":"pg"}'
```

### Frontend Checks
- [ ] Home page loads
- [ ] Admin login works (PIN: `123456`)
- [ ] Question generator works
- [ ] TTS audio plays
- [ ] Real-time sync (Firestore listeners) active
- [ ] PWA install prompt appears

## ⚙️ Optional: Vercel Cron Jobs (Token Rotation)

Add to `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/cron/rotate-token",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

Create `api/cron/rotate-token.ts` with secret verification.

## 🔐 Security Notes
- Never commit `.env` or service account JSON
- Use Vercel's encrypted environment variables
- Firestore rules should restrict writes to authenticated admins
- Consider adding API key auth for sensitive endpoints

## 📞 Support
- Vercel logs: Dashboard → Functions → View Logs
- Firestore logs: Firebase Console → Firestore → Usage
- Build logs: Vercel Dashboard → Deployments → View Build Logs