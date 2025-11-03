# Unified Multi-Channel Inbox

A full-stack unified inbox application for managing multi-channel communications (SMS, WhatsApp, Email, Twitter, Facebook) in a single interface. Built with Next.js, PostgreSQL, Prisma, BetterAuth, and modern web technologies.

## 🚀 Features

### 1. Authentication & Roles
- **BetterAuth** integration with credentials and Google OAuth
- Team-based role management (Viewer, Editor, Admin)
- Secure session management

### 2. Unified Inbox
- Threaded conversations grouped by contact
- Multi-channel message support (SMS, WhatsApp, Email, Twitter, Facebook)
- Advanced search and filtering
- Unread status tracking
- Channel badges for message identification

### 3. Rich Message Composer
- Rich text editor for message composition
- Media attachment support
- Message scheduling with preview
- Scheduled messages shown in thread timeline

### 4. Contact Management
- Contact profile modal with comprehensive information
- Phone, email, and social handle management
- Complete message history per contact
- Threaded notes (public/private)
- Inline @mentions support
- Real-time collaboration with cursors (Liveblocks)
- Auto-merge duplicate contacts

### 5. Real-time Collaboration
- WebSocket updates for messages and notes
- Live cursor tracking showing "editing by @user"
- Real-time notifications

### 6. Analytics Dashboard
- Open rates (% of messages read)
- Average response time metrics
- Conversion tracking
- Per-channel analytics with charts
- Exportable reports

### 7. Backend Integrations
- **Twilio**: SMS/WhatsApp send/receive with MMS support
- **Resend**: Email sending and receiving
- **Twitter API v2**: Direct messages
- **Facebook Messenger API**: Message handling
- Optional integrations: HubSpot, Slack, Zapier webhooks

### 8. Message Scheduler
- Postgres-based scheduling system
- Cron-like UI for scheduled messages
- Preview scheduled messages in threads

### 9. Security & Observability
- OAuth for social API integrations
- Environment variable management for secrets
- Activity logs stored in database
- Type-safe validation with Zod
- Modular architecture

### 10. Styling & UI
- Tailwind CSS for styling
- Fully responsive design
- Modern, clean UI inspired by FOLLEO
- Shadcn/ui components
- Optimistic updates via React Query
- Non-blocking media embeds

### 11. Trial Mode
- Twilio trial number display
- Restricted sending to verified contacts only
- Trial mode indicators

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Twilio account (for SMS/WhatsApp)
- Google OAuth credentials (for authentication)
- Resend account (for email)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd unified-inbox
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```
   
   Fill in your actual credentials:
   - Database URL
   - BetterAuth secret and OAuth credentials
   - Twilio credentials
   - Resend API key
   - Other optional API keys

4. **Set up the database**
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## 📁 Project Structure

```
unified-inbox/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── threads/      # Thread management
│   │   ├── messages/     # Message operations
│   │   ├── contacts/     # Contact management
│   │   ├── analytics/    # Analytics endpoints
│   │   ├── webhooks/     # Webhook handlers
│   │   └── scheduled-messages/ # Message scheduling
│   ├── (auth)/           # Auth pages
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   └── providers.tsx     # React Query provider
├── components/
│   ├── ui/               # Shadcn/ui components
│   ├── inbox/            # Inbox components
│   ├── composer/         # Message composer
│   ├── contacts/         # Contact management
│   └── analytics/        # Analytics dashboard
├── lib/
│   ├── auth.ts           # BetterAuth configuration
│   ├── db.ts             # Prisma client
│   ├── validations.ts    # Zod schemas
│   ├── utils.ts          # Utility functions
│   └── integrations/     # Third-party integrations
│       ├── twilio.ts     # Twilio integration
│       └── resend.ts     # Resend integration
└── prisma/
    └── schema.prisma     # Database schema
```

## 🔌 Integration Comparison

| Integration | Latency | Cost | Reliability | Best For |
|------------|---------|------|-------------|----------|
| **Twilio SMS** | ~1-2s | $0.0075/msg | High | SMS messaging, MMS |
| **Twilio WhatsApp** | ~1-2s | $0.005/msg | High | WhatsApp Business |
| **Resend Email** | ~500ms | $0.10/1000 | Very High | Email campaigns |
| **Twitter API v2** | ~1-3s | Free tier available | Medium | DMs, mentions |
| **Facebook Messenger** | ~1-2s | Free | High | Facebook messages |

### Key Decisions

1. **BetterAuth over NextAuth**: Better type safety and modern API
2. **Prisma ORM**: Excellent developer experience and type safety
3. **React Query**: Optimistic updates and caching out of the box
4. **Shadcn/ui**: High-quality, customizable components
5. **Tailwind CSS**: Rapid UI development
6. **Liveblocks**: Real-time collaboration made easy
7. **Zod**: Runtime type validation

## 🗄️ Database Schema

See [ERD Diagram](#erd-diagram) below for visual representation.

### Key Models
- **User**: Authentication and user profiles
- **Team**: Organization/workspace management
- **TeamMember**: Role-based access control
- **Contact**: Unified contact profiles
- **Thread**: Conversation threads grouped by contact
- **Message**: Individual messages from all channels
- **Channel**: Communication channel configuration
- **ScheduledMessage**: Message scheduling
- **Note**: Collaborative notes on contacts/threads
- **MessageAnalytics**: Analytics data

## 🔒 Security Features

- Environment variable management for secrets
- OAuth 2.0 for social integrations
- Role-based access control (RBAC)
- Activity logging for audit trails
- Type-safe API validation with Zod
- CSRF protection via BetterAuth

## 📊 Analytics Features

- **Open Rates**: Track message read status
- **Response Times**: Average time to respond
- **Channel Analytics**: Per-channel metrics
- **Conversions**: Track conversion events
- **Exportable Reports**: Download analytics data

## 🔄 Real-time Features

- WebSocket updates for new messages
- Live cursor tracking in notes
- Real-time collaboration indicators
- Instant message delivery notifications

## 🧪 Trial Mode

When enabled:
- Shows Twilio trial number
- Restricts sending to verified numbers only
- Displays trial mode indicators
- Provides upgrade prompts

## 📝 API Routes

### Authentication
- `POST /api/auth/sign-in/email` - Email/password login
- `POST /api/auth/sign-up` - User registration
- `GET /api/auth/sign-in/social/google` - Google OAuth

### Messages
- `POST /api/messages` - Send a message
- `GET /api/messages/[threadId]` - Get thread messages

### Threads
- `GET /api/threads` - List threads with filters

### Contacts
- `GET /api/contacts` - List contacts
- `POST /api/contacts` - Create contact
- `GET /api/contacts/[contactId]` - Get contact details

### Analytics
- `GET /api/analytics` - Get analytics data

### Webhooks
- `POST /api/webhooks/twilio` - Twilio incoming messages

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Database

Use a managed PostgreSQL service:
- **Vercel Postgres** (recommended for Vercel deployments)
- **Supabase**
- **Neon**
- **Railway**

### Environment Variables

Ensure all required environment variables are set in your deployment platform.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
- Open an issue on GitHub
- Check the documentation
- Review the ERD diagram for database structure

## 🎯 Roadmap

- [ ] Full Twitter API v2 integration
- [ ] Facebook Messenger webhook setup
- [ ] Advanced rich text editor (TipTap)
- [ ] Voice message support
- [ ] AI-powered message suggestions
- [ ] Advanced analytics with ML insights
- [ ] Mobile app (React Native)
- [ ] Browser extension

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [Shadcn/ui](https://ui.shadcn.com/)
- Authentication via [BetterAuth](https://better-auth.com/)
- Database via [Prisma](https://www.prisma.io/)
- Real-time via [Liveblocks](https://liveblocks.io/)