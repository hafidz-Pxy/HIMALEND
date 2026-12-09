import { X } from 'lucide-react';

export default function GuidelinesModal({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-hima-border shadow-xl fade-in">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-hima-border">
          <h3 className="text-base font-bold text-hima-text">Borrowing Guidelines</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-hima-sidebar flex items-center justify-center text-hima-muted"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <ul className="space-y-2.5 text-[13px] text-hima-muted list-disc pl-5">
          <li>
            Ajukan peminjaman minimal <strong className="text-hima-text">1 hari sebelum</strong> tanggal penggunaan.
          </li>
          <li>Periksa kelengkapan aksesoris (baterai, kabel, tas) saat serah terima barang.</li>
          <li>
            Kembalikan barang tepat waktu sesuai tanggal pada <strong className="text-hima-text">My loans</strong> agar peminjam berikutnya tidak terhambat.
          </li>
        </ul>
        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-hima-forest text-white text-xs font-semibold"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}