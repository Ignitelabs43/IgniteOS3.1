import { createClient } from "@supabase/supabase-js";

// Filled in automatically from your .env file (see .env.example) — you never
// need to edit this file directly.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  // eslint-disable-next-line no-console
  console.error(
    "Missing Supabase credentials. Copy .env.example to .env and fill in " +
    "VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from your Supabase project settings."
  );
}

export const supabase = createClient(supabaseUrl || "", supabaseKey || "");

const TABLE = "ignite_store";

/**
 * Loads a named collection (e.g. "products", "orders") from the shared
 * Supabase table. If the row doesn't exist yet, seeds it with the provided
 * default value so first-run behaves the same as before.
 */
export async function loadCollection(key, seed) {
  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select("value")
      .eq("key", key)
      .maybeSingle();

    if (error) throw error;
    if (data && data.value != null) return data.value;

    // No row yet — seed it.
    await supabase.from(TABLE).upsert({ key, value: seed });
    return seed;
  } catch (err) {
    console.error("loadCollection failed for", key, err);
    return seed;
  }
}

/**
 * Saves a named collection back to Supabase. Every device reading this key
 * will see the update the next time it loads or refreshes.
 */
export async function saveCollection(key, value) {
  try {
    const { error } = await supabase.from(TABLE).upsert({ key, value });
    if (error) throw error;
  } catch (err) {
    console.error("saveCollection failed for", key, err);
  }
}
