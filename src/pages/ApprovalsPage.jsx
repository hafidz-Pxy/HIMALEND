import { useState } from 'react';
import { Search, Check, X, RotateCcw } from 'lucide-react';
import { approveBorrowing, rejectBorrowing, returnBorrowing } from '../services/loanService';

export default function ApprovalsPage({ adminUser, borrowings, onRefresh, onToast }) {
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);

  const pendingCount = borrowings.filter((b) => b.status_peminjaman === 'Pending').length;

  const filtered = borrowings.filter((b) => {
    const status = b.status_peminjaman.toLowerCase();
    const matchTab =
      filterStatus === 'all'
        ? true
        : filterStatus === 'active'
        ? ['approved', 'overdue'].includes(status)
        : status === filterStatus;

    const matchSearch =
      (b.borrower?.nama_lengkap || '').toLowerCase().includes(search.toLowerCase()) ||
      (b.item?.nama_barang || '').toLowerCase().includes(search.toLowerCase()) ||
      (b.borrower?.nim || '').includes(search);

    return matchTab && matchSearch;
  });

  const handleAction = async (type, row) => {
    setBusyId(row.id_borrowing);
    try {
      if (type === 'approve') {
        await approveBorrowing(row.id_borrowing, row.id_item, adminUser.id_user);
        onToast(`Peminjaman "${row.item?.nama_barang}" disetujui.`);
      } else if (type === 'reject') {
        await rejectBorrowing(row.id_borrowing, adminUser.id_user);
        onToast('Pengajuan peminjaman ditolak.');
      } else if (type === 'return') {
        const catatan = window.prompt('Catatan kondisi barang saat kembali:', 'Baik & lengkap');
        if (catatan === null) { setBusyId(null); return; }
        await returnBorrowing(row.id_borrowing, row.id_item, catatan);
        onToast(`"${row.item?.nama_barang}" telah dikembalikan & status kembali Tersedia.`);
      }
      onRefresh();
    } catch (err) {
      onToast(err.message || 'Gagal memproses transaksi.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-hima-text">
            Loan approvals &amp; returns
          </h1>
          <p className="text-[13.5px] text-hima-muted mt-0.5">
            Setujui peminjaman, pantau barang terlambat (Overdue), dan catat pengembalian.
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-xl bg-hima-amberBg text-hima-amberText text-xs font-semibold">
          {pendingCount} Awaiting review
        </span>
      </div>

      <div className="bg-white rounded-2xl border border-hima-border shadow-soft overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-hima-border/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All requests' },
              { id: 'pending', label: 'Pending' },
              { id: 'active', label: 'Active / Overdue' },
              { id: 'returned', label: 'Returned' },
              { id: 'rejected', label: 'Rejected' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`px-4 py-1.5 rounded-full text-[12.5px] transition ${
                  filterStatus === tab.id
                    ? 'font-semibold bg-hima-sagePill text-hima-forest'
                    : 'font-medium text-hima-muted hover:text-hima-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-hima-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, NIM, atau barang..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#FAF9F5] border border-hima-border text-[12px] text-hima-text focus:outline-none focus:border-hima-forest"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-hima-border/70 bg-[#FCFBF9] text-[10.5px] font-bold tracking-wider uppercase text-hima-muted">
                <th className="py-3.5 pl-6 pr-3">NAMA BARANG</th>
                <th className="py-3.5 px-3">JADWAL PINJAM</th>
                <th className="py-3.5 px-3">PEMINJAM (NIM)</th>
                <th className="py-3.5 px-3 w-[25%]">KEPERLUAN</th>
                <th className="py-3.5 pl-3 pr-6 text-right">STATUS &amp; AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hima-border/70 text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-hima-muted">
                    Tidak ada data transaksi pada kategori ini.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const st = row.status_peminjaman;
                  return (
                    <tr key={row.id_borrowing} className="hover:bg-[#FCFBF9] transition">
                      <td className="py-4 pl-6 pr-3">
                        <div className="font-bold text-hima-text">{row.item?.nama_barang}</div>
                        <div className="text-[11.5px] font-mono text-hima-forest">
                          {row.item?.kode_aset}
                        </div>
                      </td>
                      <td className="py-4 px-3 text-[12.5px] text-hima-text">
                        <div>Pinjam: {row.tanggal_pinjam}</div>
                        <div className="text-hima-muted">Kembali: {row.rencana_kembali}</div>
                      </td>
                      <td className="py-4 px-3">
                        <div className="font-semibold text-hima-text">
                          {row.borrower?.nama_lengkap}
                        </div>
                        <div className="text-[11.5px] text-hima-muted">NIM: {row.borrower?.nim}</div>
                      </td>
                      <td className="py-4 px-3 text-[12.5px] text-hima-muted">{row.keperluan}</td>
                      <td className="py-4 pl-3 pr-6 text-right">
                        {st === 'Pending' && (
                          <div className="inline-flex items-center gap-2">
                            <button
                              disabled={busyId === row.id_borrowing}
                              onClick={() => handleAction('approve', row)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-hima-forest hover:bg-hima-forestDark text-white text-xs font-semibold cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                            <button
                              disabled={busyId === row.id_borrowing}
                              onClick={() => handleAction('reject', row)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-hima-dangerBg hover:bg-[#EED5D2] text-hima-dangerText text-xs font-semibold cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        )}

                        {(st === 'Approved' || st === 'Overdue') && (
                          <div className="inline-flex items-center gap-2">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                st === 'Overdue'
                                  ? 'bg-hima-dangerBg text-hima-dangerText'
                                  : 'bg-hima-sagePill text-hima-forest'
                              }`}
                            >
                              {st}
                            </span>
                            <button
                              disabled={busyId === row.id_borrowing}
                              onClick={() => handleAction('return', row)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-hima-amberBg hover:opacity-85 text-hima-amberText text-xs font-semibold cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Mark Returned</span>
                            </button>
                          </div>
                        )}

                        {(st === 'Returned' || st === 'Rejected') && (
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                              st === 'Returned'
                                ? 'bg-[#ECEEEB] text-hima-muted'
                                : 'bg-hima-dangerBg text-hima-dangerText'
                            }`}
                          >
                            {st}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}