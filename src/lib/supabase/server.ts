import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Creates a fresh per-request Supabase client for Server Components,
 * Server Actions, and Route Handlers.
 *
 * Always call this inside a request handler rather than reusing a client
 * across requests. Session token refreshes in read-only Server Components
 * should be handled by middleware once `src/middleware.ts` is enabled.
 */
export async function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl) {
    throw new Error("Missing environment variable: NEXT_PUBLIC_SUPABASE_URL");
  }

  if (!supabasePublishableKey) {
    throw new Error(
      "Missing environment variable: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
    );
  }

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a read-only Server Component; cookie writes must happen
          // in middleware, Server Actions, or Route Handlers.
        }
      },
    },
  });
}
