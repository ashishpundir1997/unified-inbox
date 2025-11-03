# Setup Guide

## Initial Setup

### 1. Database Setup

```bash
# Generate Prisma Client
npm run db:generate

# Run migrations
npm run db:migrate

# Optional: Open Prisma Studio
npm run db:studio
```

### 2. Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL` - PostgreSQL connection string
- `BETTER_AUTH_SECRET` - Secret key for BetterAuth (min 32 chars)
- `BETTER_AUTH_URL` - Your app URL (e.g., http://localhost:3000)
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `TWILIO_ACCOUNT_SID` - Twilio account SID
- `TWILIO_AUTH_TOKEN` - Twilio auth token
- `TWILIO_PHONE_NUMBER` - Your Twilio phone number
- `RESEND_API_KEY` - Resend API key for email

### 3. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

## Twilio Setup

### 1. Get Twilio Credentials

1. Sign up at [Twilio](https://www.twilio.com/)
2. Get your Account SID and Auth Token from the console
3. Purchase a phone number or use a trial number

### 2. Configure Webhook

Set your Twilio webhook URL:
- SMS: `https://your-domain.com/api/webhooks/twilio`
- WhatsApp: `https://your-domain.com/api/webhooks/twilio`

### 3. Trial Mode Restrictions

In trial mode, Twilio only allows sending to verified numbers:
- Add verified numbers to `TWILIO_VERIFIED_NUMBERS` (comma-separated)
- Set `TWILIO_TRIAL_MODE=true`

## Google OAuth Setup

### 1. Create OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (development)
   - `https://your-domain.com/api/auth/callback/google` (production)

### 2. Add to .env

```
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
```

## Resend Email Setup

### 1. Create Resend Account

1. Sign up at [Resend](https://resend.com/)
2. Verify your domain
3. Get your API key

### 2. Add to .env

```
RESEND_API_KEY=re_your_api_key
RESEND_FROM_EMAIL=noreply@yourdomain.com
```

## Scheduler Setup

The scheduler processes scheduled messages. Set up a cron job:

```bash
# Every minute
*/1 * * * * curl -X POST https://your-domain.com/api/scheduler
```

Or use a service like:
- [Cron-job.org](https://cron-job.org/)
- [EasyCron](https://www.easycron.com/)
- Vercel Cron (for Vercel deployments)

## Deployment

### Vercel

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Database

Recommended managed PostgreSQL:
- **Vercel Postgres** (for Vercel)
- **Supabase** (free tier available)
- **Neon** (serverless Postgres)
- **Railway** (easy setup)

## Next Steps

1. Set up authentication
2. Create a team
3. Add channels (Twilio, Email, etc.)
4. Configure webhooks
5. Start sending/receiving messages!

## Troubleshooting

### Database Connection Issues

```bash
# Check database URL format
postgresql://user:password@host:port/database?schema=public

# Test connection
npx prisma db pull
```

### BetterAuth Issues

- Ensure `BETTER_AUTH_SECRET` is at least 32 characters
- Check `BETTER_AUTH_URL` matches your app URL
- Verify OAuth redirect URIs match exactly

### Twilio Webhook Issues

- Use HTTPS in production (required by Twilio)
- Verify webhook URL is accessible
- Check webhook logs in Twilio console

### Prisma Issues

```bash
# Reset database (development only)
npx prisma migrate reset

# Regenerate client
npm run db:generate
```
