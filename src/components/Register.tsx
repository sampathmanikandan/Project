import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { EVENT_TYPES } from '../lib/constants';

type RegisterProps = {
  onToggleForm: () => void;
};

export default function Register({ onToggleForm }: RegisterProps) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'participant' as 'admin' | 'volunteer' | 'participant',
    age: '',
    phone: '',
    interested_event_types: [] as string[],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user.id,
        email: formData.email,
        name: formData.name,
        role: formData.role,
        age: formData.age ? parseInt(formData.age) : null,
        phone: formData.phone || null,
        interested_event_types: formData.interested_event_types,
      });

      if (profileError) {
        setError(profileError.message);
        setLoading(false);
      }
    }
  };

  const toggleEventType = (eventType: string) => {
    setFormData((prev) => ({
      ...prev,
      interested_event_types: prev.interested_event_types.includes(eventType)
        ? prev.interested_event_types.filter((t) => t !== eventType)
        : [...prev.interested_event_types, eventType],
    }));
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="bg-gray-50 border-2 border-black rounded-lg p-8 w-full max-w-2xl">
        <h2 className="text-3xl font-bold text-black mb-6 text-center">
          Create Account
        </h2>

        <form onSubmit={handleRegister} className="space-y-4">
          {error && (
            <div className="bg-red-100 border border-red-500 text-red-700 p-3 rounded">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-black mb-2 font-semibold">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 bg-white border border-black rounded text-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-black mb-2 font-semibold">Password *</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-2 bg-white border border-black rounded text-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-black mb-2 font-semibold">Full Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 bg-white border border-black rounded text-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-black mb-2 font-semibold">Role *</label>
              <select
                value={formData.role}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    role: e.target.value as 'admin' | 'volunteer' | 'participant',
                  })
                }
                className="w-full px-4 py-2 bg-white border border-black rounded text-black focus:outline-none focus:ring-2 focus:ring-black"
                required
              >
                <option value="participant">Participant</option>
                <option value="volunteer">Volunteer</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div>
              <label className="block text-black mb-2 font-semibold">Age</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-4 py-2 bg-white border border-black rounded text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-black mb-2 font-semibold">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-2 bg-white border border-black rounded text-black focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          </div>

          {formData.role === 'participant' && (
            <div>
              <label className="block text-black mb-2 font-semibold">Interested Event Types</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-2 bg-white border border-black rounded">
                {EVENT_TYPES.map((eventType) => (
                  <label
                    key={eventType}
                    className="flex items-center space-x-2 text-black cursor-pointer hover:text-gray-700"
                  >
                    <input
                      type="checkbox"
                      checked={formData.interested_event_types.includes(eventType)}
                      onChange={() => toggleEventType(eventType)}
                      className="form-checkbox text-black bg-white border-black"
                    />
                    <span className="text-sm">{eventType}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-2 rounded font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <p className="text-gray-700 text-center mt-6">
          Already have an account?{' '}
          <button
            onClick={onToggleForm}
            className="text-black hover:underline font-semibold"
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}
