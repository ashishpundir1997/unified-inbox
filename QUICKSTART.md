# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Database

Create a PostgreSQL database and update `.env`:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/unified_inbox?schema=public"
```

Then run migrations:

```bash
npm run db:generate
npm run db:migrate
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and add your credentials:

```bash
cp .env.example .env
```

**Minimum required for basic functionality:**
- `DATABASE_URL` - PostgreSQL connection
- `BETTER_AUTH_SECRET` - Random secret (min 32 chars)
- `BETTER_AUTH_URL` - Your app URL

**For messaging:**
- Twilio credentials (SMS/WhatsApp)
- Resend API key (Email)

### 4. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

## 📝 First Steps

1. **Create an account** at `/login`
2. **Set up a team** (automatically created)
3. **Add a channel** (configure Twilio/Email)
4. **Create a contact**
5. **Start messaging!**

## 🔧 Common Commands

```bash
# Development
npm run dev              # Start dev server

# Database
npm run db:generate      # Generate Prisma Client
npm run db:migrate       # Run migrations
npm run db:push          # Push schema changes
npm run db:studio        # Open Prisma Studio

# Production
npm run build            # Build for production
npm start                # Start production server
```

## 🎯 Next Steps

1. **Configure Twilio**
   - Get account SID and auth token
   - Purchase phone number
   - Set up webhook URL

2. **Set Up Google OAuth**
   - Create OAuth credentials
   - Add redirect URIs

3. **Configure Resend**
   - Verify domain
   - Get API key

4. **Set Up Scheduler**
   - Configure cron job to call `/api/scheduler`
   - Or use Vercel Cron for Vercel deployments

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Test connection
npx prisma db pull

# Reset database (development only)
npx prisma migrate reset
```

### BetterAuth Issues

- Ensure `BETTER_AUTH_SECRET` is at least 32 characters
- Check `BETTER_AUTH_URL` matches your app URL exactly

### Twilio Webhook Issues

- Use HTTPS in production (required)
- Verify webhook URL is accessible
- Check Twilio console for webhook logs

### Build Issues

```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

## 📚 Documentation

- **README.md** - Full documentation
- **docs/ERD.md** - Database schema
- **docs/SETUP.md** - Detailed setup guide
- **PROJECT_SUMMARY.md** - Project overview

## 🆘 Need Help?

1. Check the documentation files
2. Review inline code comments (JSDoc)
3. Check Prisma Studio: `npm run db:studio`
4. Review API routes for examples

## ✅ Checklist

- [ ] Database set up and migrated
- [ ] Environment variables configured
- [ ] Twilio credentials added (optional)
- [ ] Google OAuth configured (optional)
- [ ] Resend API key added (optional)
- [ ] Scheduler configured (optional)
- [ ] Webhooks set up (optional)

## 🎉 Ready to Build!

You're all set! Start building your unified inbox experience.
