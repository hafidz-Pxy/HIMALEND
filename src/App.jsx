import { useState, useEffect, useCallback, useMemo } from 'react';
import { isSupabaseConfigured } from './lib/supabaseClient';
import { fetchAllItems } from './services/itemService';
import { fetchAllBorrowings } from './services/loanService';
import LoginPanel from './components/auth/LoginPanel';
import RegisterPanel from './components/auth/RegisterPanel';
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import OverviewPage from './pages/OverviewPage';
import CatalogPage from './pages/CatalogPage';
import MyLoansPage from './pages/MyLoansPage';
import ApprovalsPage from './pages/ApprovalsPage';
import EquipmentModal from './components/modals/EquipmentModal';
import GuidelinesModal from './components/modals/GuidelinesModal';

function deduplicateBorrowings(list = []) {
  const seenIds = new Set();
  const seenSignatures = new Set();

  return list.filter((b) => {
    if (!b) return false;
    if (b.id_borrowing && seenIds.has(b.id_borrowing)) return false;

    const signature = [
      b.id_item,
      b.id_user,
      b.tanggal_pinjam,
      b.rencana_kembali,
      b.status_peminjaman,
    ].join('|');

    if (seenSignatures.has(signature)) return false;

    if (b.id_borrowing) seenIds.add(b.id_borrowing);
    seenSignatures.add(signature);
    return true;
  });
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('himalend_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [authMode, setAuthMode] = useState('login');
  const [activeView, setActiveView] = useState('overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [items, setItems] = useState([]);
  const [rawBorrowings, setRawBorrowings] = useState([]);
  const [preselectedItemId, setPreselectedItemId] = useState(null);

  const [equipmentModal, setEquipmentModal] = useState({ open: false, item: null });
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const borrowings = useMemo(
    () => deduplicateBorrowings(rawBorrowings),
    [rawBorrowings]
  );

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const loadWorkspaceData = useCallback(async () => {
    try {
      const [itemsData, borrowingsData] = await Promise.all([
        fetchAllItems(),
        fetchAllBorrowings(),
      ]);
      setItems(itemsData || []);
      setRawBorrowings(deduplicateBorrowings(borrowingsData || []));
    } catch (err) {
      showToast('Gagal memuat data dari Supabase: ' + err.message, 'error');
    }
  }, [showToast]);

  useEffect(() => {
    if (user) {
      loadWorkspaceData();
    }
  }, [user, loadWorkspaceData]);

  const handleAuthSuccess = (loggedUser) => {
    localStorage.setItem('himalend_user', JSON.stringify(loggedUser));
    setUser(loggedUser);
    setActiveView('overview');
    showToast(`Selamat datang, ${loggedUser.nama_lengkap}!`);
  };

  const handleLogout = () => {
    localStorage.removeItem('himalend_user');
    setUser(null);
    setAuthMode('login');
  };

  const handleBorrowItem = (itemId) => {
    setPreselectedItemId(itemId);
    setActiveView('loans');
  };

  const pendingCount = borrowings.filter((b) => b.status_peminjaman === 'Pending').length;
  const overdueCount = borrowings.filter((b) => b.status_peminjaman === 'Overdue').length;

  return (
    <div className="min-h-screen flex flex-col bg-hima-bg text-hima-text">
      {!isSupabaseConfigured && (
        <div className="bg-[#F4EBE1] border-b border-[#E5D5C3] px-4 py-2.5 text-center text-[12px] text-[#7A5B3E]">
          <strong>Perhatian:</strong> Variabel <code>VITE_SUPABASE_URL</code> belum terbaca di <code>.env</code>.
        </div>
      )}

      {!user ? (
        <div className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-hima-bg">
          <div className="w-full max-w-md bg-white rounded-2xl border border-hima-border shadow-card overflow-hidden fade-in">
            <div className="bg-hima-sageCard px-7 py-6 border-b border-[#DCE5D7] text-center">
              <span className="font-brand italic font-black text-[38px] leading-none tracking-tight text-[#2D4A35] block">
                HIMALEND
              </span>
              <p className="text-[12.5px] font-medium text-hima-forest mt-1.5">
                Equipment Lending Workspace · Portal
              </p>
            </div>

            {authMode === 'login' ? (
              <LoginPanel
                onLoginSuccess={handleAuthSuccess}
                onSwitchRegister={() => setAuthMode('register')}
              />
            ) : (
              <RegisterPanel
                onRegisterSuccess={handleAuthSuccess}
                onSwitchLogin={() => setAuthMode('login')}
              />
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 relative">
          <Sidebar
            activeView={activeView}
            onNavigate={setActiveView}
            isAdmin={user.role === 'admin'}
            pendingCount={pendingCount}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
            onOpenGuidelines={() => setGuidelinesOpen(true)}
            onToast={showToast}
          />

          <main className="flex-1 min-w-0 overflow-y-auto">
            <div className="max-w-[1220px] mx-auto px-4 sm:px-8 py-6 space-y-6">
              <Topbar
                activeView={activeView}
                user={user}
                overdueCount={overdueCount}
                pendingCount={pendingCount}
                onNavigate={setActiveView}
                onLogout={handleLogout}
                onOpenMobile={() => setMobileOpen(true)}
                onToast={showToast}
              />

              {activeView === 'overview' && (
                <OverviewPage
                  items={items}
                  borrowings={borrowings}
                  isAdmin={user.role === 'admin'}
                  onNavigate={setActiveView}
                  onBorrowItem={handleBorrowItem}
                />
              )}

              {activeView === 'catalog' && (
                <CatalogPage
                  items={items}
                  isAdmin={user.role === 'admin'}
                  onBorrowItem={handleBorrowItem}
                  onAddModal={() => setEquipmentModal({ open: true, item: null })}
                  onEditModal={(item) => setEquipmentModal({ open: true, item })}
                />
              )}

              {activeView === 'loans' && (
                <MyLoansPage
                  user={user}
                  items={items}
                  borrowings={borrowings}
                  preselectedItemId={preselectedItemId}
                  onClearPreselect={() => setPreselectedItemId(null)}
                  onRefresh={loadWorkspaceData}
                  onToast={showToast}
                />
              )}

              {activeView === 'approvals' && user.role === 'admin' && (
                <ApprovalsPage
                  adminUser={user}
                  borrowings={borrowings}
                  onRefresh={loadWorkspaceData}
                  onToast={showToast}
                />
              )}
            </div>
          </main>
        </div>
      )}

      <EquipmentModal
        open={equipmentModal.open}
        item={equipmentModal.item}
        onClose={() => setEquipmentModal({ open: false, item: null })}
        onSaved={loadWorkspaceData}
        onToast={showToast}
      />

      <GuidelinesModal open={guidelinesOpen} onClose={() => setGuidelinesOpen(false)} />

      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl text-[13px] font-medium shadow-lg border fade-in ${
              t.type === 'error'
                ? 'bg-hima-dangerBg border-[#EBCAC7] text-hima-dangerText'
                : 'bg-hima-forest text-white border-hima-forestDark'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}