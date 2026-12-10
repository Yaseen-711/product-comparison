import { useState } from 'react';
import { useCompare } from '../context/CompareContext';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen } = useCompare();
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  if (!authModalOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) {
      setStatus({
        type: 'error',
        message:
          'Add VITE_SUPABASE_ANON_KEY to .env.local to enable live Supabase authentication.',
      });
      return;
    }

    setLoading(true);
    setStatus({ type: '', message: '' });
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setAuthModalOpen(false);
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setStatus({
          type: 'success',
          message: 'Account created! Check your inbox or sign in now.',
        });
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={() => setAuthModalOpen(false)}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === 'signin' ? 'Sign In to SpecPulse' : 'Create Account'}</h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setAuthModalOpen(false)}
          >
            ✕
          </button>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 0 }}>
          Save side-by-side comparisons and track price-drop alerts via Supabase Auth.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              required
              className="input-control"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              className="input-control"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {status.message && (
            <div
              className={status.type === 'error' ? 'cons-box' : 'pros-box'}
              style={{ marginBottom: 14, fontSize: '0.85rem' }}
            >
              {status.message}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Working...' : mode === 'signin' ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div style={{ marginTop: 14, textAlign: 'center', fontSize: '0.86rem' }}>
          {mode === 'signin' ? (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setMode('signup')}
            >
              Need an account? Sign Up
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setMode('signin')}
            >
              Already have an account? Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
