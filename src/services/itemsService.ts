import { supabase } from '../lib/supabase';

export interface ItemRow {
  id: string;
  title: string;
  category: string;
  type: 'lost' | 'found';
  location: string;
  date: string;
  description: string;
  image_url: string | null;
  status: string;
  owner_id: string | null;
  owner_name: string | null;
  created_at: string;
}

// ── Fetch all items ──────────────────────────────────────
export const fetchItems = async (): Promise<ItemRow[]> => {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) { console.error('fetchItems error:', error); return []; }
  return data ?? [];
};

// ── Fetch items by owner ─────────────────────────────────
export const fetchMyItems = async (ownerId: string): Promise<ItemRow[]> => {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });
  if (error) { console.error('fetchMyItems error:', error); return []; }
  return data ?? [];
};

// ── Add item ─────────────────────────────────────────────
export const addItem = async (item: Omit<ItemRow, 'id' | 'created_at'>): Promise<ItemRow | null> => {
  const { data, error } = await supabase
    .from('items')
    .insert([item])
    .select()
    .single();
  if (error) { console.error('addItem error:', error); return null; }
  return data;
};

// ── Update item status ────────────────────────────────────
export const updateItemStatus = async (id: string, status: string): Promise<boolean> => {
  const { error } = await supabase
    .from('items')
    .update({ status })
    .eq('id', id);
  if (error) { console.error('updateItemStatus error:', error); return false; }
  return true;
};

// ── Delete item ───────────────────────────────────────────
export const deleteItem = async (id: string): Promise<boolean> => {
  const { error } = await supabase
    .from('items')
    .delete()
    .eq('id', id);
  if (error) { console.error('deleteItem error:', error); return false; }
  return true;
};

// ── Search items ──────────────────────────────────────────
export const searchItems = async (query: string, type?: string): Promise<ItemRow[]> => {
  let q = supabase
    .from('items')
    .select('*')
    .or(`title.ilike.%${query}%,description.ilike.%${query}%,location.ilike.%${query}%`);
  if (type && type !== 'all') q = q.eq('type', type);
  const { data, error } = await q.order('created_at', { ascending: false });
  if (error) { console.error('searchItems error:', error); return []; }
  return data ?? [];
};
