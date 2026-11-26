import { supabase } from "@/lib/supabase"
import { createLocalStorageRepository } from "./localStorageRepository"
import type { EntryRepository } from "./repository"
import { createSupabaseRepository } from "./supabaseRepository"

/** Supabase when VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set, otherwise localStorage. */
export const entries: EntryRepository = supabase ? createSupabaseRepository(supabase) : createLocalStorageRepository()
