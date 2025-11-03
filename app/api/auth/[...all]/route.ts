import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

/**
 * BetterAuth API route handler
 * Handles all authentication requests (login, signup, OAuth, etc.)
 */
export const { GET, POST } = toNextJsHandler(auth);
