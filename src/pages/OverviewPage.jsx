import { useState } from 'react';
import { Package, Calendar, CheckSquare, Clock, Search, AlertTriangle } from 'lucide-react';

export default function OverviewPage({ items, borrowings, isAdmin, onNavigate, onBorrowItem }) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const availableCount = items.filter((i) => i.status_ketersediaan === 'Tersedia').length;
  const activeLoansCount = borrowings.filter((b) =>
    ['Approved', 'Overdue'].includes(b.status_peminjaman)
  ).length;
  const pendingCount = borrowings.filter((b) => b.status_peminjaman === 'Pending').length;
  const overdueLoans = borrowings.filter((b) => b.status_peminjaman === 'Overdue');
  const pendingList = borrowings.filter((b) => b.status_peminjaman === 'Pending').slice(0, 4);

  const categories = ['All', ...new Set(items.map((i) => i.kategori))];

  const filteredItems = items
    .filter((i) => (selectedCategory === 'All' ? true : i.kategori === selectedCategory))
    .filter(
      (i) =>
        i.nama_barang.toLowerCase().includes(search.toLowerCase()) ||
        i.kode_aset.toLowerCase().includes(search.toLowerCase())
    )
    .slice(0, 5);

  return (
    <section className="fade-in space-y-6">
      {/* Hero Banner */}
      <div className="bg-hima-sageCard rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[#DCE5D7]">
        <div>
          <p className="text-[11px] font-bold tracking-wider uppercase text-hima-forest mb-2">
            GOOD THINGS ARE BETTER SHARED
          </p>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-hima-text mb-1.5">
            Your next project starts here.
          </h1>
          <p className="text-[13.5px] text-hima-muted">
            Find the right equipment, check your dates, and make it happen.
          </p>
        </div>
        <div className="bg-[#F2F6EF] rounded-2xl p-4 border border-[#DCE5D7] shrink-0">
          <p className="text-[11.5px] font-semibold text-hima-text mb-2.5">
            A little planning. A lot of possibility.
          </p>
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-2.5 py-1.5 ${
                  idx === 0
                    ? 'bg-hima-forest text-white'
                    : idx < 5
                    ? 'bg-hima-sagePill/70 text-hima-text'
                    : 'bg-white/70 text-hima-text'
                }`}
              >
                <div className={`text-[9px] ${idx === 0 ? 'opacity-80' : 'text-hima-muted'}`}>
                  {day}
                </div>
                <div className="text-xs font-bold">{15 + idx}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigate('catalog')}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-hima-border shadow-soft hover:border-hima-forest/40 transition flex items-start gap-4"
        >
          <div className="w-10 h-10 rounded-xl bg-hima-sagePill flex items-center justify-center text-hima-forest shrink-0 mt-0.5">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-hima-text leading-none mb-1.5">
              {String(availableCount).padStart(2, '0')}
            </div>
            <div className="text-[13px] font-semibold text-hima-text">Available equipment</div>
            <div className="text-[11px] text-hima-muted mt-0.5">Ready when you are</div>
          </div>
        </div>

        <div
          onClick={() => onNavigate('loans')}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-hima-border shadow-soft hover:border-hima-forest/40 transition flex items-start gap-4"
        >
          <div className="w-10 h-10 rounded-xl bg-hima-amberBg flex items-center justify-center text-hima-amberText shrink-0 mt-0.5">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-hima-text leading-none mb-1.5">
              {String(activeLoansCount).padStart(2, '0')}
            </div>
            <div className="text-[13px] font-semibold text-hima-text">Active loans</div>
            <div className="text-[11px] text-hima-muted mt-0.5">Out making things happen</div>
          </div>
        </div>

        <div
          onClick={() => isAdmin && onNavigate('approvals')}
          className={`${isAdmin ? 'cursor-pointer hover:border-hima-forest/40' : ''} bg-white rounded-2xl p-5 border border-hima-border shadow-soft transition flex items-start gap-4`}
        >
          <div className="w-10 h-10 rounded-xl bg-hima-amberBg flex items-center justify-center text-hima-amberText shrink-0 mt-0.5">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-hima-text leading-none mb-1.5">
              {String(pendingCount).padStart(2, '0')}
            </div>
            <div className="text-[13px] font-semibold text-hima-text">Pending approvals</div>
            <div className="text-[11px] text-hima-muted mt-0.5">Waiting for a review</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-hima-border shadow-soft flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#ECEEEB] flex items-center justify-center text-hima-muted shrink-0 mt-0.5">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-hima-text leading-none mb-1.5">
              {String(items.length).padStart(2, '0')}
            </div>
            <div className="text-[13px] font-semibold text-hima-text">Catalog items</div>
            <div className="text-[11px] text-hima-muted mt-0.5">Total registered assets</div>
          </div>
        </div>
      </div>

      {/* Quick Search Bar */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-hima-border shadow-soft">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-[15.5px] font-bold text-hima-text">What would you like to borrow?</h2>
          <span className="text-[12px] text-hima-muted hidden sm:inline">
            Filter real-time inventory availability.
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-hima-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search equipment by name or asset code..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text placeholder:text-hima-muted/75 focus:outline-none focus:border-hima-forest transition"
            />
          </div>
          <button
            onClick={() => onNavigate('catalog')}
            className="py-2.5 px-5 rounded-xl bg-hima-forest hover:bg-hima-forestDark text-white text-[13px] font-semibold transition shadow-soft"
          >
            Browse full catalog
          </button>
        </div>
      </div>

      {/* Catalog Preview & Loan Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3.5">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-[18px] font-bold tracking-tight text-hima-text">Equipment catalog</h2>
              <p className="text-[12.5px] text-hima-muted mt-0.5">Find your next project partner.</p>
            </div>
            <button
              onClick={() => onNavigate('catalog')}
              className="text-[12.5px] font-semibold text-hima-forest hover:underline inline-flex items-center gap-1"
            >
              <span>View all equipment</span>
              <span>→</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-hima-border shadow-soft overflow-hidden">
            <div className="px-5 py-4 border-b border-hima-border/60 flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] transition ${
                    selectedCategory === cat
                      ? 'font-semibold bg-hima-sagePill text-hima-forest'
                      : 'font-medium text-hima-muted hover:text-hima-text'
                  }`}
                >
                  {cat === 'All' ? 'All equipment' : cat}
                </button>
              ))}
            </div>

            <div className="divide-y divide-hima-border/60">
              {filteredItems.map((item) => {
                const isAvail = item.status_ketersediaan === 'Tersedia';
                return (
                  <div
                    key={item.id_item}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#FCFBF9] transition"
                  >
                    <div>
                      <div className="font-bold text-[13.5px] text-hima-text">{item.nama_barang}</div>
                      <div className="text-[11.5px] text-hima-muted">
                        {item.kode_aset} · {item.kategori} ({item.kondisi})
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          isAvail
                            ? 'bg-hima-sagePill text-hima-forest'
                            : 'bg-hima-amberBg text-hima-amberText'
                        }`}
                      >
                        {item.status_ketersediaan}
                      </span>
                      <button
                        disabled={!isAvail}
                        onClick={() => onBorrowItem(item.id_item)}
                        className={`px-3.5 py-1.5 rounded-xl text-[12px] font-semibold transition ${
                          isAvail
                            ? 'bg-hima-forest hover:bg-hima-forestDark text-white cursor-pointer'
                            : 'bg-[#F0EFEA] text-hima-muted cursor-not-allowed'
                        }`}
                      >
                        {isAvail ? 'Borrow' : 'Unavailable'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-3.5">
          <div>
            <h2 className="text-[18px] font-bold tracking-tight text-hima-text">Loan activity</h2>
            <p className="text-[12.5px] text-hima-muted mt-0.5">A quick look at what's moving.</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-hima-border shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14.5px] font-bold text-hima-text">Awaiting approval</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-hima-amberBg text-hima-amberText text-[11px] font-semibold">
                {pendingCount} requests
              </span>
            </div>

            {pendingList.length === 0 ? (
              <p className="text-[12px] text-hima-muted">Tidak ada permintaan tertunda.</p>
            ) : (
              <div className="divide-y divide-hima-border/60">
                {pendingList.map((req) => (
                  <div key={req.id_borrowing} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="font-semibold text-[13px] text-hima-text">
                      {req.item?.nama_barang}
                    </div>
                    <div className="text-[11.5px] text-hima-muted">
                      {req.borrower?.nama_lengkap} · {req.tanggal_pinjam}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {overdueLoans.length > 0 && (
            <div className="bg-hima-dangerBg rounded-2xl p-5 border border-[#EBCAC7]">
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-hima-dangerText">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Overdue Alert ({overdueLoans.length})</span>
                </span>
              </div>
              <div className="font-bold text-[14px] text-hima-text">
                {overdueLoans[0].item?.nama_barang}
              </div>
              <div className="text-[11.5px] text-hima-dangerText mt-0.5">
                {overdueLoans[0].borrower?.nama_lengkap} · Batas: {overdueLoans[0].rencana_kembali}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}