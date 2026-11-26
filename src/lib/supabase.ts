import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const url = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "")
const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

/** Null when Supabase isn't configured; the app then uses localStorage. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null

export const isSupabaseEnabled = supabase !== null
