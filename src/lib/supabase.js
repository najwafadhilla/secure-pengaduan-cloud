import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log("SUPABASE URL:", supabaseUrl);
console.log(
  "SUPABASE KEY:",
  supabaseAnonKey ? supabaseAnonKey.slice(0, 20) + "..." : "TIDAK TERBACA",
);

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Supabase belum dikonfigurasi. Cek file .env.local di folder utama project.",
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
