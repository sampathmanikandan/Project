import { useState } from 'react';
import { supabase } from '../lib/supabase';

type LoginProps = {
  onToggleForm: () => void;
};

export default function Login({ onToggleForm }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="bg-gray-50 border-2 border-black rounded-lg p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-black mb-6 text-center">
          Community Event System
        </h2>
        <p className="text-gray-700 text-center mb-8">Sign in to your account</p>

        <form onSubmit={handleLogin} className="space-y-4">
          {error && (
            <div className="bg-red-100 border border-red-500 text-red-700 p-3 rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-black mb-2 font-semibold">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 bg-white border border-black rounded text-black focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
          </div>

          <div>
            <label className="block text-black mb-2 font-semibold">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 bg-white border border-black rounded text-black focus:outline-none focus:ring-2 focus:ring-black"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-2 rounded font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-gray-700 text-center mt-6">
          Don't have an account?{' '}
          <button
            onClick={onToggleForm}
            className="text-black hover:underline font-semibold"
          >
            Register
          </button>
        </p>
      </div>
    </div>
  );
}
