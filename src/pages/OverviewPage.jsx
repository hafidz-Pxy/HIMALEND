import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Package,
  Calendar,
  CheckSquare,
  Clock,
  Search,
} from 'lucide-react';

const DAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function OverviewPage({
  items = [],
  borrowings = [],
  onNavigate,
  onBorrowItem,
}) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  });
  const [isDateFiltered, setIsDateFiltered] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All equipment');

  const weekDays = useMemo(() => {
    const today = new Date();
    const day = today.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday + weekOffset * 7);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        '0'
      )}-${String(d.getDate()).padStart(2, '0')}`;

      const bookedCount = borrowings.filter(
        (b) =>
          b.status_peminjaman !== 'Rejected' &&
          iso >= b.tanggal_pinjam &&
          iso <= b.rencana_kembali
      ).length;

      return {
        iso,
        letter: DAY_INITIALS[d.getDay()],
        dateNum: d.getDate(),
        monthLabel: d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }),
        bookedCount,
      };
    });
  }, [weekOffset, borrowings]);

  const activeLoans = useMemo(
    () =>
      borrowings.filter(
        (b) => b.status_peminjaman === 'Approved' || b.status_peminjaman === 'Overdue'
      ),
    [borrowings]
  );

  const pendingApprovals = useMemo(
    () => borrowings.filter((b) => b.status_peminjaman === 'Pending'),
    [borrowings]
  );

  const availableItemsCount = useMemo(
    () => items.filter((item) => item.status_ketersediaan === 'Tersedia').length,
    [items]
  );

  const selectedDateLoans = useMemo(
    () =>
      borrowings.filter(
        (b) =>
          b.status_peminjaman !== 'Rejected' &&
          selectedDate >= b.tanggal_pinjam &&
          selectedDate <= b.rencana_kembali
      ),
    [borrowings, selectedDate]
  );

  const categories = [
    'All equipment',
    ...new Set(items.map((i) => i.kategori).filter(Boolean)),
  ];

  const filteredItems = items.filter((item) => {
    const matchCat =
      selectedCategory === 'All equipment' || item.kategori === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      (item.nama_barang || '').toLowerCase().includes(q) ||
      (item.kode_aset || '').toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="fade-in space-y-6">
      {/* Hero Banner + Kalender Interaktif */}
      <div className="bg-hima-sageCard rounded-3xl p-6 sm:p-7 border border-[#DCE5D7] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-lg">
          <p className="text-[11px] font-bold tracking-widest uppercase text-hima-forest">
            GOOD THINGS ARE BETTER SHARED
          </p>
          <h1 className="text-2xl sm:text-[32px] font-bold text-hima-text leading-tight mt-1.5">
            Your next project starts here.
          </h1>
          <p className="text-[13.5px] text-hima-muted mt-1.5">
            Find the right equipment, check your dates, and make it happen.
          </p>
        </div>

        {/* Kalender Mini Bisa Di-slide & Diklik */}
        <div className="bg-white rounded-2xl p-4 border border-[#E2E8DF] shadow-soft min-w-[310px]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[12px] font-semibold text-hima-text">
              A little planning. A lot of possibility.
            </span>
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-medium text-hima-muted mr-1">
                {weekDays[0]?.monthLabel}
              </span>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w - 1)}
                className="p-1 rounded-lg hover:bg-hima-sageCard text-hima-forest transition cursor-pointer"
                aria-label="Minggu sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                className="p-1 rounded-lg hover:bg-hima-sageCard text-hima-forest transition cursor-pointer"
                aria-label="Minggu berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {weekDays.map((d) => {
              const isSelected = d.iso === selectedDate;
              return (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => {
                    setSelectedDate(d.iso);
                    setIsDateFiltered(true);
                  }}
                  className={`flex flex-col items-center justify-center py-2 px-2 rounded-xl transition cursor-pointer ${
                    isSelected
                      ? 'bg-hima-forest text-white shadow-sm'
                      : 'bg-[#F4F5F2] text-hima-text hover:bg-hima-sageCard'
                  }`}
                >
                  <span className="text-[10px] opacity-75">{d.letter}</span>
                  <span className="text-[13px] font-bold mt-0.5">{d.dateNum}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full mt-1 ${
                      d.bookedCount > 0
                        ? isSelected
                          ? 'bg-amber-300'
                          : 'bg-hima-forest'
                        : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {isDateFiltered && (
            <div className="mt-3 pt-2.5 border-t border-hima-border flex items-center justify-between text-[11.5px]">
              <span className="text-hima-muted">
                Jadwal <strong className="text-hima-text">{selectedDate}</strong>:{' '}
                <strong className="text-hima-forest">{selectedDateLoans.length} barang</strong>
              </span>
              <button
                type="button"
                onClick={() => setIsDateFiltered(false)}
                className="text-hima-forest font-semibold hover:underline cursor-pointer"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 4 Kartu Statistik */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-hima-border shadow-soft flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-hima-sageCard flex items-center justify-center text-hima-forest shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-hima-text">
              {String(availableItemsCount).padStart(2, '0')}
            </p>
            <p className="text-[13px] font-semibold text-hima-text">Available equipment</p>
            <p className="text-[11px] text-hima-muted">Ready when you are</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-hima-border shadow-soft flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] flex items-center justify-center text-[#8C6239] shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-hima-text">
              {String(activeLoans.length).padStart(2, '0')}
            </p>
            <p className="text-[13px] font-semibold text-hima-text">Active loans</p>
            <p className="text-[11px] text-hima-muted">Out making things happen</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-hima-border shadow-soft flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] flex items-center justify-center text-[#8C6239] shrink-0">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-hima-text">
              {String(pendingApprovals.length).padStart(2, '0')}
            </p>
            <p className="text-[13px] font-semibold text-hima-text">Pending approvals</p>
            <p className="text-[11px] text-hima-muted">Waiting for a review</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-hima-border shadow-soft flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#F2F3F0] flex items-center justify-center text-hima-muted shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-hima-text">
              {String(items.length).padStart(2, '0')}
            </p>
            <p className="text-[13px] font-semibold text-hima-text">Catalog items</p>
            <p className="text-[11px] text-hima-muted">Total registered assets</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-5 border border-hima-border shadow-soft space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-hima-text">
            What would you like to borrow?
          </h2>
          <span className="text-[12px] text-hima-muted hidden sm:inline">
            Filter real-time inventory availability.
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-hima-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search equipment by name or asset code..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] focus:outline-none focus:border-hima-forest"
            />
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="px-5 py-2.5 rounded-xl bg-hima-forest text-white text-[13px] font-semibold hover:bg-hima-forestDark transition cursor-pointer"
          >
            Browse full catalog
          </button>
        </div>
      </div>

      {/* Bottom Split: Equipment Catalog & Loan Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[16px] font-bold text-hima-text">Equipment catalog</h3>
              <p className="text-[12px] text-hima-muted">Find your next project partner.</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="text-[12.5px] font-semibold text-hima-forest hover:underline cursor-pointer"
            >
              View all equipment →
            </button>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-hima-border shadow-soft space-y-4">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-hima-sageCard text-hima-forest font-semibold'
                      : 'text-hima-muted hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="divide-y divide-hima-border">
              {filteredItems.slice(0, 5).map((item) => {
                const isAvailable = item.status_ketersediaan === 'Tersedia';
                return (
                  <div
                    key={item.id_item}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-[14px] font-bold text-hima-text">
                        {item.nama_barang}
                      </p>
                      <p className="text-[11.5px] text-hima-muted font-mono">
                        {item.kode_aset} · {item.kategori} ({item.kondisi_barang || 'Baik'})
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`px-3 py-1 rounded-full text-[11.5px] font-medium ${
                          !isAvailable
                            ? 'bg-[#F5EFE6] text-[#8C6239]'
                            : 'bg-hima-sageCard text-hima-forest'
                        }`}
                      >
                        {item.status_ketersediaan || 'Tersedia'}
                      </span>
                      <button
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => onBorrowItem(item.id_item)}
                        className={`px-3.5 py-1.5 rounded-xl text-[12px] font-semibold transition ${
                          !isAvailable
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-hima-forest text-white hover:bg-hima-forestDark cursor-pointer'
                        }`}
                      >
                        {!isAvailable ? 'Unavailable' : 'Borrow'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Loan Activity */}
        <div className="space-y-3">
          <div>
            <h3 className="text-[16px] font-bold text-hima-text">Loan activity</h3>
            <p className="text-[12px] text-hima-muted">
              {isDateFiltered
                ? `Jadwal aktif pada ${selectedDate}`
                : "A quick look at what's moving."}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-hima-border shadow-soft space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-bold text-hima-text">
                {isDateFiltered ? 'Scheduled on date' : 'Awaiting approval'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F5EFE6] text-[#8C6239]">
                {isDateFiltered
                  ? `${selectedDateLoans.length} items`
                  : `${pendingApprovals.length} requests`}
              </span>
            </div>

            <div className="divide-y divide-hima-border">
              {(isDateFiltered ? selectedDateLoans : pendingApprovals).length === 0 ? (
                <p className="text-[12.5px] text-hima-muted py-4 text-center">
                  Tidak ada jadwal peminjaman pada filter ini.
                </p>
              ) : (
                (isDateFiltered ? selectedDateLoans : pendingApprovals).map((b) => (
                  <div key={b.id_borrowing} className="py-3">
                    <p className="text-[13px] font-bold text-hima-text">
                      {b.item?.nama_barang}
                    </p>
                    <p className="text-[11.5px] text-hima-muted mt-0.5">
                      {b.borrower?.nama_lengkap} · {b.tanggal_pinjam} s/d {b.rencana_kembali}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}