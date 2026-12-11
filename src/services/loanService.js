import { supabase } from '../lib/supabaseClient';

export async function syncOverdueLoans() {
  const today = new Date().toISOString().split('T')[0];
  await supabase
    .from('borrowings')
    .update({ status_peminjaman: 'Overdue' })
    .eq('status_peminjaman', 'Approved')
    .lt('rencana_kembali', today)
    .is('tanggal_kembali_aktual', null);
}

export async function fetchAllBorrowings() {
  await syncOverdueLoans();
  const { data, error } = await supabase
    .from('borrowings')
    .select(`
      *,
      borrower:users!borrowings_id_user_fkey(id_user, nim, nama_lengkap, username),
      item:items!borrowings_id_item_fkey(id_item, kode_aset, nama_barang, kategori, status_ketersediaan)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function submitBorrowRequest({
  id_user,
  itemIds,
  tanggal_pinjam,
  rencana_kembali,
  keperluan,
}) {
  const { data: selectedItems, error: checkErr } = await supabase
    .from('items')
    .select('id_item, nama_barang, status_ketersediaan')
    .in('id_item', itemIds);

  if (checkErr) throw checkErr;

  const unavailable = selectedItems.find(
    (i) => i.status_ketersediaan !== 'Tersedia'
  );
  if (unavailable) {
    throw new Error(
      `"${unavailable.nama_barang}" sedang tidak tersedia (${unavailable.status_ketersediaan}).`
    );
  }

  // Cek apakah sudah ada booking Pending/Approved/Overdue di rentang tanggal yang sama
  const { data: conflictRows, error: conflictErr } = await supabase
    .from('borrowings')
    .select('id_borrowing, id_item, tanggal_pinjam, rencana_kembali')
    .in('id_item', itemIds)
    .in('status_peminjaman', ['Pending', 'Approved', 'Overdue'])
    .lte('tanggal_pinjam', rencana_kembali)
    .gte('rencana_kembali', tanggal_pinjam);

  if (conflictErr) throw conflictErr;
  if (conflictRows && conflictRows.length > 0) {
    throw new Error(
      `Barang sudah diajukan atau dipinjam pada jadwal ${conflictRows[0].tanggal_pinjam} s/d ${conflictRows[0].rencana_kembali}.`
    );
  }

  const rows = itemIds.map((id_item) => ({
    id_user,
    id_item,
    keperluan: keperluan.trim(),
    tanggal_pinjam,
    rencana_kembali,
    status_peminjaman: 'Pending',
  }));

  const { error } = await supabase.from('borrowings').insert(rows);
  if (error) {
    if (error.code === '23505') {
      throw new Error('Pengajuan peminjaman yang sama sudah tercatat.');
    }
    throw error;
  }
}

export async function approveBorrowing(id_borrowing, id_item, adminId) {
  const { error: bErr } = await supabase
    .from('borrowings')
    .update({ status_peminjaman: 'Approved', approved_by: adminId })
    .eq('id_borrowing', id_borrowing);
  if (bErr) throw bErr;

  const { error: iErr } = await supabase
    .from('items')
    .update({ status_ketersediaan: 'Sedang Dipinjam' })
    .eq('id_item', id_item);
  if (iErr) throw iErr;
}

export async function rejectBorrowing(id_borrowing, adminId) {
  const { error } = await supabase
    .from('borrowings')
    .update({ status_peminjaman: 'Rejected', approved_by: adminId })
    .eq('id_borrowing', id_borrowing);
  if (error) throw error;
}

export async function returnBorrowing(
  id_borrowing,
  id_item,
  catatan_kondisi_kembali = 'Baik & lengkap'
) {
  const today = new Date().toISOString().split('T')[0];
  const { error: bErr } = await supabase
    .from('borrowings')
    .update({
      status_peminjaman: 'Returned',
      tanggal_kembali_aktual: today,
      catatan_kondisi_kembali,
    })
    .eq('id_borrowing', id_borrowing);
  if (bErr) throw bErr;

  const { error: iErr } = await supabase
    .from('items')
    .update({ status_ketersediaan: 'Tersedia' })
    .eq('id_item', id_item);
  if (iErr) throw iErr;
}