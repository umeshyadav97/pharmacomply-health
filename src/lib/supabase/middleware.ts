import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes the Supabase auth session on incoming requests and preserves
 * Supabase-supplied anti-caching headers whenever auth cookies are written.
 *
 * Ready to be wired into `src/middleware.ts` once approved.
 */
export async function updateSession(request: NextRequest) {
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

  let supabaseResponse = NextResponse.next({
    request,
  });
  // `@supabase/ssr` sends cache-control headers only on the first cookie write
  // for a client instance; retain them in case `setAll` is called again.
  const cacheHeaders = new Map<string, string>();

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        Object.entries(headers).forEach(([key, value]) => {
          cacheHeaders.set(key, value);
        });

        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        supabaseResponse = NextResponse.next({
          request,
        });

        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });

        cacheHeaders.forEach((value, key) => {
          supabaseResponse.headers.set(key, value);
        });
      },
    },
  });

  // Do not run logic between createServerClient and getClaims() to avoid
  // subtle session-refresh issues.
  await supabase.auth.getClaims();

  return supabaseResponse;
}
