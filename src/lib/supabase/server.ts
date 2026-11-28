import { createServerClient } from "@supabase/ssr";
import { createClient as createBaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * True when the Supabase public credentials are present. Server components
 * read process.env at runtime, so this reflects the deployed environment.
 */
export const isSupabaseConfigured = Boolean(
  (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim() &&
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim()
);

/**
 * Creates a server-only Supabase client with the service role key.
 * Used exclusively for platform admin operations (creating users, resetting passwords).
 */
export function createServiceRoleClient(): SupabaseClient | null {
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

  if (!supabaseUrl || !serviceKey) {
    return null;
  }

  return createBaseClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/**
 * Creates a fresh Supabase client bound to the current request's cookies.
 * Create a new client for every render — never share across requests.
 *
 * Cookie writes are delegated to src/proxy.ts (session refresh happens there),
 * so `setAll` failures inside Server Components are safe to ignore.
 */
export async function createClient(): Promise<SupabaseClient> {
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Supabase is not configured. Copy .env.example to .env.local and fill in " +
        "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component — the proxy refreshes the session
          // and writes cookies on the response, so this is safe to ignore.
        }
      },
    },
  });
}
