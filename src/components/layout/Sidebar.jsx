import { LayoutGrid, Package, Calendar, CheckSquare, HelpCircle, X } from 'lucide-react';

export default function Sidebar({
  activeView,
  onNavigate,
  isAdmin,
  pendingCount,
  mobileOpen,
  onCloseMobile,
  onOpenGuidelines,
  onToast,
}) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'catalog', label: 'Equipment catalog', icon: Package },
    { id: 'loans', label: 'My loans', icon: Calendar },
    ...(isAdmin ? [{ id: 'approvals', label: 'Loan approvals', icon: CheckSquare, badge: pendingCount }] : []),
  ];

  const renderNavList = (closeAfter = false) => (
    <div className="space-y-1">
      <p className="px-3.5 text-[10.5px] font-bold tracking-wider uppercase text-hima-muted/80 mb-2">
        WORKSPACE
      </p>
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = activeView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              onNavigate(item.id);
              if (closeAfter) onCloseMobile();
            }}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] transition text-left ${
              active
                ? 'font-semibold bg-hima-forest text-white shadow-soft'
                : 'font-medium text-hima-text/80 hover:bg-hima-sagePill/70'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </span>
            {typeof item.badge === 'number' && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  active ? 'bg-white/20 text-white' : 'bg-hima-sagePill text-hima-forest'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col justify-between w-[235px] shrink-0 bg-hima-sidebar border-r border-hima-border px-4 py-7 select-none">
        <div>
          <div className="px-2 mb-8">
            <button onClick={() => onNavigate('overview')} className="inline-block text-left">
              <span className="font-brand italic font-black text-[34px] leading-none tracking-tight text-[#2D4A35]">
                HIMALEND
              </span>
            </button>
          </div>
          {renderNavList(false)}
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#E4ECE0] border border-[#D8E2D3]">
            <p className="font-bold text-[13px] text-hima-text leading-snug mb-1.5">
              A little care goes a long way.
            </p>
            <p className="text-[11px] text-hima-muted leading-relaxed mb-3">
              Return equipment on time so the next idea can happen.
            </p>
            <button
              onClick={onOpenGuidelines}
              className="text-[11.5px] font-semibold text-hima-forest hover:underline inline-flex items-center gap-1"
            >
              <span>Borrowing guidelines</span>
              <span>↗</span>
            </button>
          </div>

          <button
            onClick={() => onToast('Butuh bantuan? Hubungi admin inventaris HIMALEND.')}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-[12.5px] font-medium text-hima-muted hover:text-hima-text transition"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Help &amp; support</span>
          </button>
          <p className="px-3 text-[10.5px] text-hima-muted/70">Equipment, shared better.</p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-xs">
          <div className="w-64 h-full bg-hima-sidebar p-5 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="font-brand italic font-black text-2xl tracking-tight text-hima-forest">
                  HIMALEND
                </span>
                <button
                  onClick={onCloseMobile}
                  className="w-8 h-8 rounded-lg hover:bg-hima-sagePill flex items-center justify-center text-hima-text"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderNavList(true)}
            </div>
            <button
              onClick={() => {
                onOpenGuidelines();
                onCloseMobile();
              }}
              className="text-xs font-semibold text-hima-forest text-left px-2"
            >
              Borrowing guidelines ↗
            </button>
          </div>
        </div>
      )}
    </>
  );
}