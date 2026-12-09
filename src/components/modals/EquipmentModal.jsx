import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { createItem, updateItem, deleteItem } from '../../services/itemService';

export default function EquipmentModal({ open, item, onClose, onSaved, onToast }) {
  const isEdit = Boolean(item);
  const [form, setForm] = useState({
    kode_aset: '',
    nama_barang: '',
    kategori: 'Elektronik',
    kondisi: 'Baik',
    status_ketersediaan: 'Tersedia',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (item) {
      setForm({
        kode_aset: item.kode_aset,
        nama_barang: item.nama_barang,
        kategori: item.kategori,
        kondisi: item.kondisi,
        status_ketersediaan: item.status_ketersediaan,
      });
    } else {
      setForm({
        kode_aset: '',
        nama_barang: '',
        kategori: 'Elektronik',
        kondisi: 'Baik',
        status_ketersediaan: 'Tersedia',
      });
    }
  }, [item, open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await updateItem(item.id_item, form);
        onToast('Data barang berhasil diperbarui.');
      } else {
        await createItem(form);
        onToast('Barang baru berhasil ditambahkan ke katalog.');
      }
      onSaved();
      onClose();
    } catch (err) {
      onToast(err.message || 'Gagal menyimpan barang.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Hapus "${item.nama_barang}" dari katalog?`)) return;
    setLoading(true);
    try {
      await deleteItem(item.id_item);
      onToast('Barang berhasil dihapus.');
      onSaved();
      onClose();
    } catch (err) {
      onToast(err.message || 'Gagal menghapus barang.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-hima-border shadow-xl overflow-hidden fade-in">
        <div className="px-6 py-4 bg-hima-sageCard border-b border-[#DCE5D7] flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-hima-text">
              {isEdit ? 'Edit Katalog Barang' : 'Tambah Katalog Barang'}
            </h3>
            <p className="text-[11.5px] text-hima-forest">Khusus Admin HMJ · Tersimpan ke Supabase</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white/60 flex items-center justify-center text-hima-text cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1">
                KODE ASET <span className="text-hima-dangerText">*</span>
              </label>
              <input
                type="text"
                value={form.kode_aset}
                onChange={(e) => setForm({ ...form, kode_aset: e.target.value })}
                placeholder="HMJ-ELK-005"
                required
                className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] font-semibold text-hima-text focus:outline-none focus:border-hima-forest"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1">
                NAMA BARANG <span className="text-hima-dangerText">*</span>
              </label>
              <input
                type="text"
                value={form.nama_barang}
                onChange={(e) => setForm({ ...form, nama_barang: e.target.value })}
                placeholder="Contoh: Kamera Sony Alpha A6400"
                required
                className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text focus:outline-none focus:border-hima-forest"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1">
                KATEGORI <span className="text-hima-dangerText">*</span>
              </label>
              <select
                value={form.kategori}
                onChange={(e) => setForm({ ...form, kategori: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text focus:outline-none focus:border-hima-forest"
              >
                <option value="Elektronik">Elektronik</option>
                <option value="Perlengkapan Acara">Perlengkapan Acara</option>
                <option value="Atribut Organisasi">Atribut Organisasi</option>
                <option value="Dokumentasi">Dokumentasi</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1">
                KONDISI <span className="text-hima-dangerText">*</span>
              </label>
              <select
                value={form.kondisi}
                onChange={(e) => setForm({ ...form, kondisi: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text focus:outline-none focus:border-hima-forest"
              >
                <option value="Baik">Baik</option>
                <option value="Rusak Ringan">Rusak Ringan</option>
                <option value="Rusak Berat">Rusak Berat</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1">
                STATUS <span className="text-hima-dangerText">*</span>
              </label>
              <select
                value={form.status_ketersediaan}
                onChange={(e) => setForm({ ...form, status_ketersediaan: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text focus:outline-none focus:border-hima-forest"
              >
                <option value="Tersedia">Tersedia</option>
                <option value="Sedang Dipinjam">Sedang Dipinjam</option>
                <option value="Hilang">Hilang</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-hima-border flex items-center justify-between gap-3">
            {isEdit && (
              <button
                type="button"
                disabled={loading}
                onClick={handleDelete}
                className="px-3.5 py-2 rounded-xl bg-hima-dangerBg hover:bg-[#EED5D2] text-hima-dangerText text-xs font-semibold transition cursor-pointer"
              >
                Hapus Barang
              </button>
            )}
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#F4F3EE] hover:bg-hima-border text-hima-text text-xs font-semibold transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 rounded-xl bg-hima-forest hover:bg-hima-forestDark text-white text-xs font-semibold transition shadow-soft cursor-pointer"
              >
                {loading ? 'Menyimpan...' : 'Simpan Katalog'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}