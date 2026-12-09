import { supabase } from '../lib/supabaseClient';

export async function loginAccount(username, password) {
  const { data, error } = await supabase
    .from('users')
    .select('id_user, nim, nama_lengkap, username, role')
    .eq('username', username.trim())
    .eq('password', password)
    .single();

  if (error || !data) throw new Error('Username atau password tidak sesuai.');
  return data;
}

export async function registerAccount({ nim, nama_lengkap, username, password }) {
  const { data, error } = await supabase
    .from('users')
    .insert([{
      nim: nim.trim(),
      nama_lengkap: nama_lengkap.trim(),
      username: username.trim(),
      password,
      role: 'mahasiswa',
    }])
    .select('id_user, nim, nama_lengkap, username, role')
    .single();

  if (error) {
    if (error.code === '23505') throw new Error('NIM atau Username sudah terdaftar.');
    throw new Error(error.message);
  }
  return data;
}