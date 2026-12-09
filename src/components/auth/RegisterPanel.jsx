import { useState } from 'react';
import { registerAccount } from '../../services/authService';

export default function RegisterPanel({ onRegisterSuccess, onSwitchLogin }) {
  const [form, setForm] = useState({
    nim: '',
    nama_lengkap: '',
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      const user = await registerAccount(form);
      onRegisterSuccess(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-7">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-hima-text">Register as new user</h1>
        <p className="text-[12.5px] text-hima-muted mt-0.5">
          Buat akun mahasiswa baru untuk meminjam inventaris HMJ.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1">
            NAMA LENGKAP <span className="text-hima-dangerText">*</span>
          </label>
          <input
            type="text"
            value={form.nama_lengkap}
            onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
            placeholder="Contoh: Hafidz Adriansyah"
            required
            className="w-full px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text focus:outline-none focus:border-hima-forest"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1">
              NIM <span className="text-hima-dangerText">*</span>
            </label>
            <input
              type="text"
              value={form.nim}
              onChange={(e) => setForm({ ...form, nim: e.target.value })}
              placeholder="00000157327"
              required
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text focus:outline-none focus:border-hima-forest"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1">
              USERNAME <span className="text-hima-dangerText">*</span>
            </label>
            <input
              type="text"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="hafidz_a"
              required
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text focus:outline-none focus:border-hima-forest"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1">
              PASSWORD <span className="text-hima-dangerText">*</span>
            </label>
            <input
              type="password"
              minLength={4}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min. 4 karakter"
              required
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text focus:outline-none focus:border-hima-forest"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-hima-muted mb-1">
              KONFIRMASI <span className="text-hima-dangerText">*</span>
            </label>
            <input
              type="password"
              minLength={4}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Ulangi password"
              required
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-hima-border text-[13px] text-hima-text focus:outline-none focus:border-hima-forest"
            />
          </div>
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
          {loading ? 'Creating account...' : 'Create Account'}
        </button>

        <div className="pt-2 border-t border-hima-border/80">
          <button
            type="button"
            onClick={onSwitchLogin}
            className="w-full py-2 px-4 rounded-xl bg-hima-sagePill/75 hover:bg-hima-sageHover text-hima-forest text-[12.5px] font-semibold transition cursor-pointer"
          >
            ← Back to Login
          </button>
        </div>
      </form>
    </div>
  );
}