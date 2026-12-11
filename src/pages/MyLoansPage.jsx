import { useState, useEffect, useMemo } from 'react';
import { Trash2, Calendar, Package, Plus, CheckCircle2 } from 'lucide-react';
import { submitBorrowRequest } from '../services/loanService';

export default function MyLoansPage({
  user,
  items = [],
  borrowings = [],
  preselectedItemId,
  onClearPreselect,
  onRefresh,
  onToast,
}) {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const availableItems = useMemo(
    () => items.filter((i) => i.status_ketersediaan === 'Tersedia'),
    [items]
  );

  const [pickerId, setPickerId] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [borrowDate, setBorrowDate] = useState(todayStr);
  const [returnDate, setReturnDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  // Set default dropdown ke item tersedia pertama jika pickerId kosong
  useEffect(() => {
    if (!pickerId && availableItems.length > 0) {
      setPickerId(String(availableItems[0].id_item));
    }
  }, [availableItems, pickerId]);

  // Tangani item yang diklik dari Overview / Catalog
  useEffect(() => {
    if (preselectedItemId) {
      const targetId = String(preselectedItemId);
      setSelectedIds((prev) =>
        prev.some((id) => String(id) === targetId) ? prev : [...prev, preselectedItemId]
      );
      if (onClearPreselect) onClearPreselect();
    }
  }, [preselectedItemId, onClearPreselect]);

  const myLoans = useMemo(
    () => borrowings.filter((b) => String(b.id_user) === String(user.id_user)),
    [borrowings, user.id_user]
  );

  const handleAddItem = () => {
    const rawId = pickerId || availableItems[0]?.id_item;
    if (!rawId) return;

    const matchedItem = availableItems.find(
      (i) => String(i.id_item) === String(rawId)
    );
    const actualId = matchedItem ? matchedItem.id_item : rawId;

    if (selectedIds.some((id) => String(id) === String(actualId))) {
      onToast('Barang tersebut sudah ada di daftar pilihan.', 'error');
      return;
    }
    setSelectedIds((prev) => [...prev, actualId]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return; // Kunci langsung mencegah double-submit

    if (selectedIds.length === 0) {
      onToast('Pilih minimal 1 barang untuk dipinjam.', 'error');
      return;
    }
    if (returnDate < borrowDate) {
      onToast('Tanggal kembali tidak boleh lebih awal dari tanggal pinjam.', 'error');
      return;
    }
    if (!reason.trim()) {
      onToast('Isi alasan atau keperluan proyek terlebih dahulu.', 'error');
      return;
    }

    setLoading(true);
    try {
      await submitBorrowRequest({
        id_user: user.id_user,
        itemIds: selectedIds,
        tanggal_pinjam: borrowDate,
        rencana_kembali: returnDate,
        keperluan: reason.trim(),
      });
      onToast('Pengajuan peminjaman berhasil dikirim!');
      setSelectedIds([]);
      setReason('');
      await onRefresh();
    } catch (err) {
      onToast(err.message || 'Gagal mengajukan peminjaman.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const statusBadge = (status) => {
    const map = {
      Pending: 'bg-hima-amberBg text-hima-amberText',
      Approved: 'bg-hima-sagePill text-hima-forest',
      Returned: 'bg-[#ECEEEB] text-hima-muted',
      Rejected: 'bg-hima-dangerBg text-hima-dangerText',
      Overdue: 'bg-hima-dangerBg text-hima-dangerText font-bold',
      Missing: 'bg-hima-dangerBg text-hima-dangerText font-bold',
    };
    return map[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <section className="fade-in space-y-6">
      <div>
        <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-hima-text">
          My loans
        </h1>
        <p className="text-[13.5px] text-hima-muted mt-0.5">
          Submit a new borrowing request and track your active items.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Pengajuan */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-7 border border-hima-border shadow-soft">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-hima-border/70">
            <div>
              <h2 className="text-[16px] font-bold text-hima-text">
                Form Peminjaman Barang
              </h2>
              <p className="text-[12px] text-hima-muted mt-0.5">
                Peminjam: <strong>{user.nama_lengkap}</strong> (NIM: {user.nim})
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-hima-sagePill text-hima-forest text-[11px] font-semibold">
              New Request
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-hima-muted">
                  PILIH BARANG YANG DIPINJAM <span className="text-hima-dangerText">*</span>
                </label>
                {selectedIds.length > 0 && (
                  <span className="text-[11px] font-semibold text-hima-forest">
                    {selectedIds.length} barang dipilih
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <select
                  value={pickerId}
                  onChange={(e) => setPickerId(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] font-medium text-hima-text focus:outline-none focus:border-hima-forest"
                >
                  {availableItems.length === 0 && (
                    <option value="">Semua barang sedang dipinjam</option>
                  )}
                  {availableItems.map((item) => (
                    <option key={item.id_item} value={item.id_item}>
                      {item.kode_aset} — {item.nama_barang}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={availableItems.length === 0}
                  onClick={handleAddItem}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-hima-sagePill hover:bg-hima-sageHover text-hima-forest text-[12.5px] font-semibold transition shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Barang</span>
                </button>
              </div>

              {selectedIds.length > 0 && (
                <div className="mt-3 space-y-2">
                  {selectedIds.map((id) => {
                    const eq = items.find((i) => String(i.id_item) === String(id));
                    if (!eq) return null;
                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Package className="w-4 h-4 text-hima-forest shrink-0" />
                          <strong className="text-hima-forest font-mono text-[12px] shrink-0">
                            {eq.kode_aset}
                          </strong>
                          <span className="truncate font-medium text-hima-text">
                            {eq.nama_barang}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedIds(
                              selectedIds.filter((x) => String(x) !== String(id))
                            )
                          }
                          className="text-hima-dangerText hover:opacity-75 p-1 cursor-pointer shrink-0"
                          title="Hapus dari daftar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-hima-muted mb-1.5">
                  TANGGAL PEMINJAMAN <span className="text-hima-dangerText">*</span>
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={borrowDate}
                  onChange={(e) => {
                    setBorrowDate(e.target.value);
                    if (returnDate < e.target.value) {
                      setReturnDate(e.target.value);
                    }
                  }}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] font-medium text-hima-text focus:outline-none focus:border-hima-forest"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-hima-muted mb-1.5">
                  TANGGAL PENGEMBALIAN <span className="text-hima-dangerText">*</span>
                </label>
                <input
                  type="date"
                  min={borrowDate}
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] font-medium text-hima-text focus:outline-none focus:border-hima-forest"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-bold uppercase tracking-wider text-hima-muted mb-1.5">
                ALASAN MEMINJAM / KEPERLUAN PROYEK{' '}
                <span className="text-hima-dangerText">*</span>
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                placeholder="Jelaskan secara singkat kegiatan atau kebutuhan proyek Anda..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text focus:outline-none focus:border-hima-forest resize-none"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-hima-border/70">
              <p className="text-[11.5px] text-hima-muted">
                Pengajuan akan tersimpan ke Supabase dan ditinjau oleh admin inventaris.
              </p>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-hima-forest hover:bg-hima-forestDark text-white text-[13px] font-semibold transition shadow-soft cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? 'Mengirim...' : 'Submit loan request'}</span>
                <span>→</span>
              </button>
            </div>
          </form>
        </div>

        {/* Daftar Peminjaman Saya */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-hima-border shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[15px] font-bold text-hima-text">Peminjaman Saya</h3>
              <p className="text-[12px] text-hima-muted">
                Riwayat &amp; status peminjaman akun Anda.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-hima-amberBg text-hima-amberText text-[11px] font-semibold">
              {myLoans.length} items
            </span>
          </div>

          {myLoans.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-hima-border rounded-xl">
              <Package className="w-7 h-7 text-hima-muted mx-auto mb-2 opacity-60" />
              <p className="text-[13px] font-medium text-hima-text">
                Belum ada riwayat peminjaman
              </p>
              <p className="text-[11.5px] text-hima-muted mt-0.5">
                Pilih barang di formulir samping untuk mulai meminjam.
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {myLoans.map((loan) => (
                <div
                  key={loan.id_borrowing}
                  className="p-3.5 rounded-xl bg-[#FAF9F5] border border-hima-border space-y-2 hover:border-[#D5DDD0] transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-[13.5px] text-hima-text">
                        {loan.item?.nama_barang}
                      </div>
                      <div className="text-[11px] font-mono text-hima-forest">
                        {loan.item?.kode_aset}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${statusBadge(
                        loan.status_peminjaman
                      )}`}
                    >
                      {loan.status_peminjaman}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11.5px] text-hima-muted">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Pinjam: <strong>{loan.tanggal_pinjam}</strong> · Kembali:{' '}
                      <strong>{loan.rencana_kembali}</strong>
                    </span>
                  </div>

                  <div className="text-[12px] text-hima-text/80">{loan.keperluan}</div>

                  {loan.status_peminjaman === 'Returned' &&
                    loan.catatan_kondisi_kembali && (
                      <div className="pt-1.5 border-t border-hima-border/60 flex items-center gap-1.5 text-[11px] text-hima-forest">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Kondisi kembali: {loan.catatan_kondisi_kembali}</span>
                      </div>
                    )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}