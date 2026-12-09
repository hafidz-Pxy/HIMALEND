import { useState } from 'react';
import { loginAccount } from '../../services/authService';

export default function LoginPanel({ onLoginSuccess, onSwitchRegister }) {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await loginAccount(username, password);
      if (isAdminMode && user.role !== 'admin') {
        throw new Error('Akun ini tidak memiliki hak akses Admin HMJ.');
      }
      onLoginSuccess(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-7">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-hima-text">
          {isAdminMode ? 'Admin Inventaris Sign In' : 'Sign in to workspace'}
        </h1>
        <p className="text-[12.5px] text-hima-muted mt-0.5">
          {isAdminMode
            ? 'Masuk sebagai Admin HMJ untuk mengelola katalog dan persetujuan.'
            : 'Log in as a student to browse and borrow HMJ equipment.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1.5">
            USERNAME
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={isAdminMode ? 'admin_hmj' : 'Enter your username'}
            required
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13.5px] text-hima-text placeholder:text-hima-muted/60 focus:outline-none focus:border-hima-forest transition"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1.5">
            PASSWORD
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13.5px] text-hima-text placeholder:text-hima-muted/60 focus:outline-none focus:border-hima-forest transition"
          />
        </div>

        {error && (
          <div className="px-3.5 py-2.5 rounded-xl bg-hima-dangerBg border border-[#EBCAC7] text-hima-dangerText text-[12px] font-medium">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-xl bg-hima-forest hover:bg-hima-forestDark text-white text-[13.5px] font-semibold transition shadow-soft cursor-pointer disabled:opacity-60"
        >
          {loading ? 'Signing in...' : isAdminMode ? 'Login as Admin' : 'Login'}
        </button>

        <div className="pt-3 border-t border-hima-border/80 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onSwitchRegister}
            className="w-full py-2 px-4 rounded-xl bg-white hover:bg-[#FAF9F5] border border-hima-border text-hima-text text-[12.5px] font-semibold transition inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>+ Register as new user</span>
          </button>

          <button
            type="button"
            onClick={() => { setIsAdminMode(!isAdminMode); setError(''); }}
            className="w-full py-2 px-4 rounded-xl bg-hima-sagePill/75 hover:bg-hima-sageHover text-hima-forest text-[12.5px] font-semibold transition inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isAdminMode ? '← Back to Student Login' : 'Login as Admin'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}