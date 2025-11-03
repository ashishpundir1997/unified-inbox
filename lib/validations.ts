import { z } from "zod";

/**
 * Zod validation schemas for type-safe API requests
 */

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const messageSchema = z.object({
  threadId: z.string().cuid(),
  channelId: z.string().cuid(),
  body: z.string().min(1, "Message body is required"),
  bodyHtml: z.string().optional(),
  subject: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export const scheduledMessageSchema = z.object({
  threadId: z.string().cuid(),
  channelId: z.string().cuid(),
  body: z.string().min(1, "Message body is required"),
  bodyHtml: z.string().optional(),
  scheduledAt: z.coerce.date(),
  metadata: z.record(z.any()).optional(),
});

export const contactSchema = z.object({
  displayName: z.string().min(1, "Display name is required"),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  identifiers: z.array(
    z.object({
      type: z.enum([
        "PHONE",
        "EMAIL",
        "TWITTER",
        "FACEBOOK",
        "SLACK",
        "CUSTOM",
      ]),
      value: z.string().min(1, "Identifier value is required"),
      label: z.string().optional(),
      isPrimary: z.boolean().optional(),
    })
  ),
});

export const noteSchema = z.object({
  threadId: z.string().cuid().optional(),
  contactId: z.string().cuid().optional(),
  content: z.string().min(1, "Note content is required"),
  isPrivate: z.boolean().optional(),
  mentions: z.array(z.string()).optional(),
});

export const threadFilterSchema = z.object({
  channel: z.string().nullable().optional(),
  isUnread: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  search: z.string().nullable().optional(),
  contactId: z.string().cuid().nullable().optional(),
});
