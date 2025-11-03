# Entity Relationship Diagram (ERD)

## Database Schema Overview

This document provides a visual representation of the database schema for the Unified Multi-Channel Inbox application.

## ERD Diagram (Mermaid)

```mermaid
erDiagram
    User ||--o{ Session : has
    User ||--o{ Account : has
    User ||--o{ TeamMember : "member of"
    User ||--o{ Thread : owns
    User ||--o{ Note : creates
    User ||--o{ ScheduledMessage : schedules
    User ||--o{ ActivityLog : generates

    Team ||--o{ TeamMember : contains
    Team ||--o{ Contact : has
    Team ||--o{ Thread : contains
    Team ||--o{ Channel : has
    Team ||--o{ TeamSettings : configures

    TeamMember }o--|| User : "is user"
    TeamMember }o--|| Team : "belongs to team"

    Contact ||--o{ ContactIdentifier : "has identifiers"
    Contact ||--o{ Thread : "has conversations"
    Contact ||--o{ ContactTag : "tagged with"
    Contact ||--o{ Note : "has notes"
    Contact ||--o{ ContactMerge : "source of merge"
    Contact ||--o{ ContactMerge : "target of merge"

    Thread ||--o{ Message : contains
    Thread ||--o{ Note : "has notes"
    Thread }o--|| Contact : "with contact"
    Thread }o--o| User : "assigned to"

    Message }o--|| Thread : "in thread"
    Message }o--|| Channel : "via channel"
    Message ||--o| ScheduledMessage : "from scheduled"
    Message ||--o| MessageAnalytics : "has analytics"

    Channel ||--o{ Message : "handles messages"
    Channel ||--o{ Webhook : "has webhooks"
    Channel }o--|| Team : "belongs to team"

    ScheduledMessage }o--|| Thread : "for thread"
    ScheduledMessage }o--|| Channel : "via channel"
    ScheduledMessage }o--|| User : "created by"

    Note }o--|| User : "created by"
    Note }o--o| Thread : "on thread"
    Note }o--o| Contact : "on contact"

    MessageAnalytics }o--|| Message : "for message"

    Webhook }o--o| Channel : "for channel"

    TeamSettings }o--|| Team : "configures team"

    ActivityLog }o--|| User : "by user"
```

## Entity Descriptions

### Core Entities

#### User
- Authentication and user management
- Supports BetterAuth with OAuth and credentials
- Links to teams, threads, notes, and activity logs

#### Team
- Organization/workspace management
- Contains contacts, threads, channels, and settings
- Supports multi-tenancy

#### TeamMember
- Role-based access control
- Roles: VIEWER, EDITOR, ADMIN
- Links users to teams with specific permissions

#### Contact
- Unified contact profiles across all channels
- Contains identifiers (phone, email, social handles)
- Supports tagging and duplicate merging
- Has message history and notes

#### Thread
- Conversation threads grouped by contact
- Tracks unread status and last message time
- Can be assigned to specific users
- Contains messages and notes

#### Message
- Individual messages from all channels
- Supports inbound and outbound messages
- Tracks delivery status
- Links to analytics data
- Can originate from scheduled messages

#### Channel
- Communication channel configuration
- Types: SMS, WhatsApp, Email, Twitter, Facebook, Slack, HubSpot
- Stores credentials and metadata
- Supports trial mode restrictions

### Supporting Entities

#### ContactIdentifier
- Phone numbers, emails, social handles
- Supports multiple identifiers per contact
- Primary identifier flag

#### ContactTag
- Tags for organizing contacts
- Simple key-value pairs

#### ContactMerge
- Tracks duplicate contact merging
- Records source and target contacts
- Audit trail for merges

#### ScheduledMessage
- Message scheduling system
- Postgres-based cron-like functionality
- Links to threads and channels
- Tracks scheduling status

#### Note
- Collaborative notes on contacts/threads
- Supports public/private notes
- Inline @mentions support
- Real-time collaboration ready

#### MessageAnalytics
- Analytics data per message
- Open rates, click tracking
- Conversion events
- Performance metrics

#### Webhook
- External webhook configurations
- Per-channel webhook management
- Event subscription system

#### ActivityLog
- Audit trail and observability
- User actions tracking
- Entity change history
- Security monitoring

#### TeamSettings
- Team-specific configurations
- JSON-based flexible settings
- Extensible configuration

## Relationships

### One-to-Many
- User → Sessions, Accounts, TeamMembers, Threads, Notes, ScheduledMessages, ActivityLogs
- Team → TeamMembers, Contacts, Threads, Channels, Settings
- Contact → Identifiers, Threads, Tags, Notes, Merges
- Thread → Messages, Notes
- Channel → Messages, Webhooks
- Message → Analytics

### Many-to-Many
- Contact ↔ Contact (via ContactMerge for duplicates)

### Optional Relationships
- Thread → Owner (User) - can be unassigned
- Note → Thread/Contact - can be team-wide or specific
- Message → ScheduledMessage - only if scheduled
- Message → Analytics - only if tracked

## Indexes

### Performance Optimizations
- User.email (unique)
- Team.slug (unique)
- Contact.displayName
- Thread.lastMessageAt, isUnread
- Message.externalId, channelType
- ScheduledMessage.scheduledAt, status
- ActivityLog.createdAt, userId

## Enums

### TeamRole
- VIEWER: Read-only access
- EDITOR: Can create/edit messages
- ADMIN: Full team management

### ChannelType
- SMS, WHATSAPP, EMAIL, TWITTER, FACEBOOK, SLACK, HUBSPOT

### IdentifierType
- PHONE, EMAIL, TWITTER, FACEBOOK, SLACK, CUSTOM

### MessageDirection
- INBOUND: Received messages
- OUTBOUND: Sent messages

### MessageStatus
- PENDING, SENT, DELIVERED, READ, FAILED, SCHEDULED

### ScheduledStatus
- PENDING: Awaiting send time
- SENT: Successfully sent
- CANCELLED: Cancelled before send

## Data Flow

### Message Flow
1. Incoming webhook (Twilio/Email/Twitter/Facebook)
2. Channel identifies message source
3. Contact created/found by identifier
4. Thread created/found for contact
5. Message created with status tracking
6. Analytics updated on read

### Outbound Flow
1. User composes message
2. Scheduled or immediate send
3. Channel integration sends message
4. Message record created
5. Thread updated with last message time
6. Analytics initialized

### Contact Merging
1. Duplicate detection algorithm
2. ContactMerge record created
3. Source contact's threads/messages linked to target
4. Source contact archived/removed
5. Activity log entry created

## Security Considerations

- User passwords hashed (via BetterAuth)
- OAuth credentials encrypted in Account table
- Channel credentials stored as JSON (should be encrypted)
- Activity logs provide audit trail
- Team-based isolation enforced at query level
