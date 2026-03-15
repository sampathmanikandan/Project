import { useState, useEffect } from 'react';
import { supabase, Event } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, MapPin, LogOut, Tag, CheckCircle } from 'lucide-react';

export default function ParticipantDashboard() {
  const { profile, signOut } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<string[]>([]);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    fetchEvents();
    fetchRegistrations();
  }, [profile]);

  const fetchEvents = async () => {
    const { data } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });
    if (data) setEvents(data);
  };

  const fetchRegistrations = async () => {
    if (!profile) return;

    const { data } = await supabase
      .from('event_registrations')
      .select('event_id')
      .eq('participant_id', profile.id);

    if (data) {
      setRegistrations(data.map((r) => r.event_id));
    }
  };

  const registerForEvent = async (eventId: string) => {
    if (!profile) return;

    const { error } = await supabase.from('event_registrations').insert({
      event_id: eventId,
      participant_id: profile.id,
    });

    if (!error) {
      fetchRegistrations();
    }
  };

  const unregisterFromEvent = async (eventId: string) => {
    if (!profile) return;

    const { error } = await supabase
      .from('event_registrations')
      .delete()
      .eq('event_id', eventId)
      .eq('participant_id', profile.id);

    if (!error) {
      fetchRegistrations();
    }
  };

  const isRegistered = (eventId: string) => registrations.includes(eventId);

  const filteredEvents = events.filter((event) => {
    if (filter === 'all') return true;
    if (filter === 'registered') return isRegistered(event.id);
    if (filter === 'interested') {
      return profile?.interested_event_types?.includes(event.event_type);
    }
    return event.event_type === filter;
  });

  const upcomingEvents = filteredEvents.filter((e) => e.status === 'upcoming');
  const ongoingEvents = filteredEvents.filter((e) => e.status === 'ongoing');

  const uniqueEventTypes = Array.from(new Set(events.map((e) => e.event_type)));

  return (
    <div className="min-h-screen bg-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-black">Participant Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back, {profile?.name}</p>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm">Total Events</p>
                <p className="text-3xl font-bold text-black mt-1">{events.length}</p>
              </div>
              <Calendar className="text-black" size={40} />
            </div>
          </div>

          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm">My Registrations</p>
                <p className="text-3xl font-bold text-black mt-1">{registrations.length}</p>
              </div>
              <CheckCircle className="text-black" size={40} />
            </div>
          </div>

          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm">Interested Types</p>
                <p className="text-3xl font-bold text-black mt-1">
                  {profile?.interested_event_types?.length || 0}
                </p>
              </div>
              <Tag className="text-black" size={40} />
            </div>
          </div>
        </div>

        <div className="bg-gray-50 border-2 border-black rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-black mb-4">Filter Events</h2>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded transition-colors font-semibold ${
                filter === 'all'
                  ? 'bg-black text-white'
                  : 'bg-white text-black border border-black hover:bg-gray-100'
              }`}
            >
              All Events
            </button>
            <button
              onClick={() => setFilter('registered')}
              className={`px-4 py-2 rounded transition-colors font-semibold ${
                filter === 'registered'
                  ? 'bg-black text-white'
                  : 'bg-white text-black border border-black hover:bg-gray-100'
              }`}
            >
              My Registrations
            </button>
            <button
              onClick={() => setFilter('interested')}
              className={`px-4 py-2 rounded transition-colors font-semibold ${
                filter === 'interested'
                  ? 'bg-black text-white'
                  : 'bg-white text-black border border-black hover:bg-gray-100'
              }`}
            >
              Interested Types
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <h2 className="text-xl font-bold text-black mb-4">Upcoming Events</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingEvents.length === 0 ? (
                <p className="text-gray-600">No upcoming events found</p>
              ) : (
                upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-white border border-black rounded p-4"
                  >
                    <h3 className="text-black font-semibold text-lg">{event.name}</h3>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-2">
                      <Tag size={14} />
                      {event.event_type}
                    </div>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-1">
                      <Calendar size={14} />
                      {new Date(event.date).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-1">
                      <MapPin size={14} />
                      {event.location}
                    </div>
                    {isRegistered(event.id) ? (
                      <button
                        onClick={() => unregisterFromEvent(event.id)}
                        className="mt-3 w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <CheckCircle size={18} />
                        Unregister
                      </button>
                    ) : (
                      <button
                        onClick={() => registerForEvent(event.id)}
                        className="mt-3 w-full bg-black text-white py-2 rounded hover:bg-gray-800 transition-colors"
                      >
                        Register
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <h2 className="text-xl font-bold text-black mb-4">Ongoing Events</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ongoingEvents.length === 0 ? (
                <p className="text-gray-600">No ongoing events</p>
              ) : (
                ongoingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-white border border-black rounded p-4"
                  >
                    <h3 className="text-black font-semibold text-lg">{event.name}</h3>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-2">
                      <Tag size={14} />
                      {event.event_type}
                    </div>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-1">
                      <Calendar size={14} />
                      {new Date(event.date).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-1">
                      <MapPin size={14} />
                      {event.location}
                    </div>
                    {isRegistered(event.id) && (
                      <div className="mt-3 flex items-center gap-2 text-green-600">
                        <CheckCircle size={18} />
                        <span className="text-sm font-semibold">Registered</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
