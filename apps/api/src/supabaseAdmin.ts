import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getConfig } from "./env.js";

let serviceClient: SupabaseClient | null = null;

export function getServiceSupabase(): SupabaseClient {
  if (!serviceClient) {
    const { supabaseUrl, supabaseServiceRoleKey } = getConfig();
    serviceClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return serviceClient;
}
