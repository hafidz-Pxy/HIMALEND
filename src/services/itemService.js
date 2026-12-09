import { supabase } from '../lib/supabaseClient';

export async function fetchAllItems() {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .order('id_item', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createItem(payload) {
  const { data, error } = await supabase.from('items').insert([payload]).select().single();
  if (error) {
    if (error.code === '23505') throw new Error('Kode aset sudah digunakan.');
    throw error;
  }
  return data;
}

export async function updateItem(id_item, payload) {
  const { data, error } = await supabase
    .from('items')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id_item', id_item)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteItem(id_item) {
  const { error } = await supabase.from('items').delete().eq('id_item', id_item);
  if (error) throw error;
}