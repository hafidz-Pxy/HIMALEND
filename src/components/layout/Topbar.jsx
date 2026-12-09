import { Bell, Menu } from 'lucide-react';

const BREADCRUMB_MAP = {
  overview: 'OVERVIEW',
  catalog: 'EQUIPMENT CATALOG',
  loans: 'MY LOANS',
  approvals: 'LOAN APPROVALS',
};

export default function Topbar({
  activeView,
  user,
  overdueCount,
  pendingCount,
  onNavigate,
  onLogout,
  onOpenMobile,
  onToast,
}) {
  const handleBellClick = () => {
    if (overdueCount > 0) {
      onToast(`Peringatan: Terdapat ${overdueCount} peminjaman melewati batas kembali (Overdue)!`);
    } else if (pendingCount > 0 && user.role === 'admin') {
      onToast(`Terdapat ${pendingCount} pengajuan peminjaman menunggu persetujuan.`);
    } else {
      onToast('Tidak ada notifikasi mendesak saat ini.');
    }
  };

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden bg-hima-sidebar border-b border-hima-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobile}
            className="p-2 rounded-xl bg-white/80 border border-hima-border text-hima-text"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-brand italic font-black text-2xl tracking-tight text-hima-forest">
            HIMALEND
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('loans')}
            className="bg-hima-forest hover:bg-hima-forestDark text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition"
          >
            + New loan
          </button>
          <button
            onClick={onLogout}
            className="px-2.5 py-2 rounded-xl bg-white border border-hima-border text-xs font-semibold text-hima-muted hover:text-hima-dangerText transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Desktop / Workspace Utility Bar */}
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider uppercase text-hima-muted">
          <span>WORKSPACE</span>
          <span>/</span>
          <span className="text-hima-text">{BREADCRUMB_MAP[activeView] || 'OVERVIEW'}</span>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 ml-auto">
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-hima-sagePill/80 text-hima-forest text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-hima-forest" />
            <span>Supabase Connected</span>
          </span>

          <div className="inline-flex items-center gap-2 bg-white border border-hima-border rounded-xl px-3 py-1.5 shadow-soft">
            <span className="w-2 h-2 rounded-full bg-hima-forest" />
            <span className="text-[12px] font-semibold text-hima-text">
              {user.nama_lengkap} ({user.role === 'admin' ? 'Admin' : 'Student'})
            </span>
            <span className="text-hima-border">|</span>
            <button
              onClick={onLogout}
              className="text-[11.5px] font-semibold text-hima-muted hover:text-hima-dangerText transition cursor-pointer"
            >
              Logout
            </button>
          </div>

          <button
            onClick={handleBellClick}
            className="relative w-10 h-10 rounded-full bg-white border border-hima-border flex items-center justify-center text-hima-text hover:bg-hima-sagePill/40 transition shadow-soft"
            title="Notifications"
          >
            <Bell className="w-[18px] h-[18px]" />
            {(overdueCount > 0 || pendingCount > 0) && (
              <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-[#D97742]" />
            )}
          </button>

          <button
            onClick={() => onNavigate('loans')}
            className="hidden sm:inline-flex items-center gap-2 bg-hima-forest hover:bg-hima-forestDark text-white text-[13px] font-semibold px-4 py-2.5 rounded-xl transition shadow-soft"
          >
            <span>+</span>
            <span>New loan</span>
          </button>
        </div>
      </header>
    </>
  );
}