import { createBrowserClient } from "@supabase/ssr";

// Dipakai di Client Components. Aman dipakai di browser karena
// hanya memakai ANON KEY (dibatasi oleh Row Level Security di database).
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
