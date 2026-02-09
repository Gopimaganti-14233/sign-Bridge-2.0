# Sign Bridge — Commands & Environment Variables

## Prerequisites

- **Node.js** >= 18.x (recommended: 20.x or later)
- **pnpm** >= 9.x (install: `npm install -g pnpm`)
- **Git**

## Service Account Setup

### 1. Clerk (Authentication)

1. Go to [clerk.com](https://clerk.com) and create an account
2. Create a new application
3. Choose "Email" and/or "Google" as sign-in methods
4. Go to **API Keys** in the dashboard
5. Copy `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`
6. Go to **Webhooks** → Create endpoint:
   - URL: `https://your-domain.com/api/webhooks/clerk` (use ngrok for local dev)
   - Events: `user.created`, `user.updated`, `user.deleted`
   - Copy the **Signing Secret** as `CLERK_WEBHOOK_SECRET`

### 2. Neon (PostgreSQL Database)

1. Go to [neon.tech](https://neon.tech) and create an account
2. Create a new project (name: `sign-bridge`)
3. Create a database (name: `sign_bridge`)
4. Go to **Connection Details**
5. Copy the connection string as `DATABASE_URL`
   - Format: `postgresql://username:password@host/sign_bridge?sslmode=require`

### 3. UploadThing (File Storage)

1. Go to [uploadthing.com](https://uploadthing.com) and create an account
2. Create a new app (name: `sign-bridge`)
3. Go to **API Keys**
4. Copy the `UPLOADTHING_TOKEN`

### 4. Google AI / Gemini (AI Features)

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Sign in with your Google account
3. Click **Get API Key** → Create API key
4. Copy the key as `GOOGLE_GENERATIVE_AI_API_KEY`

### 5. Deepgram (Voice Recognition)

> The app uses Deepgram for real-time voice-to-text via WebSocket streaming. It works across all modern browsers (not just Chrome) and supports Indian English (en-IN) and Hindi.

1. Go to [deepgram.com](https://deepgram.com) and create a free account
2. Go to **API Keys** → Create a new key with "Member" permissions
3. Copy as `DEEPGRAM_API_KEY`
4. Free tier includes $200 in credits (no credit card required)

---

## Environment Variables

Create a `.env.local` file in the project root:

```bash
cp .env.example .env.local
```

Then fill in your values:

```env
# ============================================
# Clerk Authentication
# ============================================
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx
CLERK_SECRET_KEY=sk_test_xxxxxxxxxxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
CLERK_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx

# ============================================
# Database (Neon PostgreSQL)
# ============================================
DATABASE_URL=postgresql://username:password@ep-xxxxx.us-east-2.aws.neon.tech/sign_bridge?sslmode=require

# ============================================
# UploadThing (File Storage)
# ============================================
UPLOADTHING_TOKEN=xxxxxxxxxxxxx

# ============================================
# Google AI (Gemini)
# ============================================
GOOGLE_GENERATIVE_AI_API_KEY=xxxxxxxxxxxxx

# ============================================
# Deepgram (Voice Recognition)
# ============================================
DEEPGRAM_API_KEY=xxxxxxxxxxxxx

# ============================================
# App Configuration
# ============================================
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Installation Commands

```bash
# Clone the repository
git clone <repo-url>
cd sign-bridge

# Install dependencies
pnpm install

# Copy environment file
cp .env.example .env.local
# Then edit .env.local with your API keys
```

---

## Database Commands

```bash
# Generate migration from schema changes
pnpm drizzle-kit generate

# Apply migrations to database
pnpm drizzle-kit migrate

# Open Drizzle Studio (database GUI)
pnpm drizzle-kit studio

# Seed the database with ISL content
pnpm db:seed
```

---

## Development Commands

```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Lint code
pnpm lint
```

---

## Package Scripts Reference

| Command | Description |
|---|---|
| `pnpm dev` | Start Next.js dev server on port 3000 |
| `pnpm build` | Create production build |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |
| `pnpm drizzle-kit generate` | Generate DB migrations |
| `pnpm drizzle-kit migrate` | Run DB migrations |
| `pnpm drizzle-kit studio` | Open Drizzle Studio GUI |
| `pnpm db:seed` | Seed database with ISL content |

---

## Local Development with Webhooks

Clerk webhooks require a public URL. For local development:

```bash
# Install ngrok
npm install -g ngrok

# Start tunnel
ngrok http 3000

# Copy the HTTPS URL and set it in Clerk Dashboard → Webhooks
# Example: https://abc123.ngrok.io/api/webhooks/clerk
```

---

## Troubleshooting

### "DATABASE_URL is not set"
- Ensure `.env.local` exists and has the `DATABASE_URL` variable
- Restart the dev server after changing env vars

### Clerk sign-in redirects to wrong URL
- Check `NEXT_PUBLIC_CLERK_SIGN_IN_URL` is set to `/sign-in`
- Check `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` is set to `/dashboard`

### Camera not working
- Ensure you're on `localhost` or HTTPS (camera API requires secure context)
- Check browser permissions for camera access
- Try a different browser if Web Speech API is not supported

### TensorFlow.js model not loading
- Ensure model files exist in `public/models/isl-gesture/`
- Check browser console for CORS or 404 errors
- Verify WebGL 2.0 support in your browser

### UploadThing upload fails
- Verify `UPLOADTHING_TOKEN` is correct
- Check file size limits (images: 4MB, GIFs: 10MB, videos: 50MB)

### Drizzle migration errors
- Ensure `DATABASE_URL` is correct and the database exists
- Try `pnpm drizzle-kit drop` to reset migrations (development only)
- Check Neon dashboard for connection limits
