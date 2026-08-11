import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    })
  : null;

export const isSupabaseConfigured = Boolean(supabase);

export const querySupabase = async (tables, select = '*', options = {}) => {
  if (!supabase) return null;

  const tableCandidates = Array.isArray(tables) ? tables : [tables];

  for (const table of tableCandidates) {
    try {
      let query = supabase.from(table).select(select);

      if (options.eq) {
        query = query.eq(options.eq.column, options.eq.value);
      }

      if (options.orderBy) {
        query = query.order(options.orderBy.column, { ascending: options.orderBy.ascending ?? false });
      }

      if (options.limit) {
        query = query.limit(options.limit);
      }

      const { data, error } = await query;
      if (error) throw error;
      if (Array.isArray(data) && data.length > 0) return data;
      if (data) return data;
    } catch (error) {
      console.warn(`[supabase] Failed for table ${table}:`, error.message || error);
    }
  }

  return [];
};

export const insertSupabaseRecord = async (tables, payload) => {
  if (!supabase) return null;

  for (const table of (Array.isArray(tables) ? tables : [tables])) {
    try {
      const { data, error } = await supabase.from(table).insert(payload).select().single();
      if (error) throw error;
      return data;
    } catch (error) {
      console.warn(`[supabase] Insert failed for table ${table}:`, error.message || error);
    }
  }

  return null;
};

export const updateSupabaseRecord = async (tables, id, payload) => {
  if (!supabase) return null;

  for (const table of (Array.isArray(tables) ? tables : [tables])) {
    try {
      const { data, error } = await supabase.from(table).update(payload).eq('id', id).select().single();
      if (error) throw error;
      return data;
    } catch (error) {
      console.warn(`[supabase] Update failed for table ${table}:`, error.message || error);
    }
  }

  return null;
};

export const deleteSupabaseRecord = async (tables, id) => {
  if (!supabase) return null;

  for (const table of (Array.isArray(tables) ? tables : [tables])) {
    try {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (!error) return true;
    } catch (error) {
      console.warn(`[supabase] Delete failed for table ${table}:`, error.message || error);
    }
  }

  return false;
};
