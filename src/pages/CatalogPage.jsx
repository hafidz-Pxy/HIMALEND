import { useState } from 'react';
import { Plus, Search, Pencil } from 'lucide-react';

export default function CatalogPage({ items, isAdmin, onBorrowItem, onAddModal, onEditModal }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');

  const categories = ['All', ...new Set(items.map((i) => i.kategori))];

  const filtered = items.filter((item) => {
    const matchCat = category === 'All' || item.kategori === category;
    const matchStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'available'
        ? item.status_ketersediaan === 'Tersedia'
        : item.status_ketersediaan !== 'Tersedia';
    const matchSearch =
      item.nama_barang.toLowerCase().includes(search.toLowerCase()) ||
      item.kode_aset.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchStatus && matchSearch;
  });

  return (
    <section className="fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-hima-text">
            Equipment catalog
          </h1>
          <p className="text-[13.5px] text-hima-muted mt-0.5">Find your next project partner.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-xs text-hima-muted font-medium">
            Showing <span className="font-bold text-hima-text">{filtered.length}</span> items
          </div>
          {isAdmin && (
            <button
              onClick={onAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-hima-forest hover:bg-hima-forestDark text-white text-[12.5px] font-semibold transition shadow-soft cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Katalog</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Card */}
      <div className="bg-white rounded-2xl p-5 border border-hima-border shadow-soft flex flex-col sm:flex-row gap-3.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-hima-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama barang atau kode aset (contoh: HMJ-ELK-001)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text focus:outline-none focus:border-hima-forest"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-[12.5px] font-medium text-hima-text bg-[#FAF9F5] border border-hima-border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-hima-forest"
        >
          <option value="all">Status: All</option>
          <option value="available">Tersedia saja</option>
          <option value="on_loan">Sedang Dipinjam / Hilang</option>
        </select>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-hima-border shadow-soft overflow-hidden">
        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-hima-border/70 flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-[12.5px] transition ${
                category === cat
                  ? 'font-semibold bg-hima-sagePill text-hima-forest'
                  : 'font-medium text-hima-muted hover:text-hima-text'
              }`}
            >
              {cat === 'All' ? 'All equipment' : cat}
            </button>
          ))}
        </div>

        <div className="hidden sm:grid grid-cols-12 px-6 py-3 text-[10.5px] font-bold tracking-wider uppercase text-hima-muted border-b border-hima-border/60 bg-[#FCFBF9]">
          <div className="col-span-5">EQUIPMENT</div>
          <div className="col-span-3 text-center">STATUS &amp; KONDISI</div>
          <div className="col-span-4 text-right">ACTION</div>
        </div>

        <div className="divide-y divide-hima-border/70">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-hima-muted">
              Tidak ada peralatan yang sesuai filter.
            </div>
          ) : (
            filtered.map((item) => {
              const isAvail = item.status_ketersediaan === 'Tersedia';
              return (
                <div
                  key={item.id_item}
                  className="grid grid-cols-1 sm:grid-cols-12 items-center px-6 py-4 gap-3 hover:bg-[#FCFBF9] transition"
                >
                  <div className="sm:col-span-5">
                    <div className="font-bold text-[14px] text-hima-text">{item.nama_barang}</div>
                    <div className="text-[12px] text-hima-muted mt-0.5">
                      <span className="font-mono font-semibold text-hima-forest">{item.kode_aset}</span> ·{' '}
                      {item.kategori}
                    </div>
                  </div>

                  <div className="sm:col-span-3 flex sm:justify-center items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-[11.5px] font-semibold ${
                        isAvail
                          ? 'bg-hima-sagePill text-hima-forest'
                          : item.status_ketersediaan === 'Hilang'
                          ? 'bg-hima-dangerBg text-hima-dangerText'
                          : 'bg-hima-amberBg text-hima-amberText'
                      }`}
                    >
                      {item.status_ketersediaan}
                    </span>
                    <span className="text-[11.5px] text-hima-muted">({item.kondisi})</span>
                  </div>

                  <div className="sm:col-span-4 flex items-center sm:justify-end gap-2">
                    {isAdmin && (
                      <button
                        onClick={() => onEditModal(item)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#F4F3EE] hover:bg-hima-border text-hima-text text-[12px] font-semibold transition cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    )}
                    <button
                      disabled={!isAvail}
                      onClick={() => onBorrowItem(item.id_item)}
                      className={`px-4 py-2 rounded-xl text-[12.5px] font-semibold transition ${
                        isAvail
                          ? 'bg-hima-forest hover:bg-hima-forestDark text-white shadow-soft cursor-pointer'
                          : 'bg-[#F0EFEA] text-hima-muted cursor-not-allowed'
                      }`}
                    >
                      {isAvail ? 'Ajukan Pinjam' : 'Tidak Tersedia'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}