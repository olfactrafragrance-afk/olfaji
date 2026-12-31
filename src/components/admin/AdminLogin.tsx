import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowLeft, Database, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';

export const AdminLogin: React.FC = () => {
  const { signIn, user, isAdmin, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await signIn(email.trim(), password);
    if (res.error) setError(res.error);
    setSubmitting(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050505] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <img
              src="/images/olfaji-logo.jpg"
              alt="Olfaji Fragrances"
              className="logo-blend mx-auto h-20 w-auto object-contain"
            />
          </Link>
          <h1 className="gold-text mt-4 font-display text-4xl font-semibold">
            Store Manager Portal
          </h1>
          <p className="mt-1 text-sm text-ivory-300">
            Manage products, inventory, orders, custom blends, and analytics.
          </p>
        </div>

        {!isSupabaseConfigured ? (
          <div className="card-luxury space-y-4 border-amber-500/40 p-6">
            <div className="flex items-center gap-2.5 text-amber-300">
              <Database className="h-5 w-5 shrink-0" />
              <h2 className="font-semibold">Connect Supabase First</h2>
            </div>
            <p className="text-sm leading-relaxed text-ivory-300">
              This store uses zero fake or demo data. To activate your live Store Manager
              Dashboard, connect your real Supabase project:
            </p>
            <ol className="list-decimal space-y-2 pl-5 text-xs leading-relaxed text-ivory-200">
              <li>Create a project at supabase.com and run <code className="text-gold-200">supabase/schema.sql</code> in SQL Editor.</li>
              <li>Create your manager user under Authentication → Users and insert it into <code className="text-gold-200">public.admin_users</code>.</li>
              <li>Copy <code className="text-gold-200">.env.example</code> to <code className="text-gold-200">.env</code> with your real <code className="text-gold-200">VITE_SUPABASE_URL</code> and <code className="text-gold-200">VITE_SUPABASE_ANON_KEY</code>.</li>
            </ol>
            <p className="text-xs text-ivory-400">
              Full instructions are saved in <code className="text-gold-200">SUPABASE_SETUP.md</code>.
            </p>
            <Link to="/" className="btn-outline-gold w-full">
              <ArrowLeft className="h-4 w-4" />
              Back to Storefront
            </Link>
          </div>
        ) : user && !isAdmin ? (
          <div className="card-luxury space-y-4 border-rose-500/40 p-6 text-center">
            <Lock className="mx-auto h-9 w-9 text-rose-400" />
            <h2 className="font-display text-2xl text-ivory-50">Access Pending</h2>
            <p className="text-sm text-ivory-300">
              Signed in as <span className="font-semibold text-gold-200">{user.email}</span>,
              but this account is not yet listed in <code className="text-gold-200">public.admin_users</code>.
              Add your user ID in Supabase SQL Editor (see <code className="text-gold-200">SUPABASE_SETUP.md</code>).
            </p>
            <div className="flex flex-col gap-2">
              <button type="button" onClick={() => void signOut()} className="btn-outline-gold w-full">
                Sign Out
              </button>
              <Link to="/" className="text-xs text-ivory-400 hover:text-gold-200">
                ← Return to Storefront
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card-luxury space-y-5 border-gold-400/30 p-7">
            <div>
              <label className="label-luxury">Manager Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-luxury"
                placeholder="olfactrafragrance@gmail.com"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="label-luxury">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-luxury"
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-gold w-full py-3.5">
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
            </button>

            <div className="text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs text-ivory-400 transition hover:text-gold-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Storefront
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
