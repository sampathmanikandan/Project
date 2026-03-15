import { useState, useEffect } from 'react';
import { supabase, Event, Task, Profile } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { EVENT_TYPES } from '../lib/constants';
import { Calendar, MapPin, Users, LogOut, Plus, CheckCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { profile, signOut } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [volunteers, setVolunteers] = useState<Profile[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [showAssignTask, setShowAssignTask] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<string>('');

  const [newEvent, setNewEvent] = useState({
    name: '',
    date: '',
    location: '',
    event_type: EVENT_TYPES[0],
    status: 'upcoming' as 'upcoming' | 'ongoing' | 'completed',
  });

  const [newTask, setNewTask] = useState({
    event_id: '',
    volunteer_id: '',
    task_name: '',
  });

  useEffect(() => {
    fetchEvents();
    fetchVolunteers();
    fetchRegistrations();
  }, []);

  const fetchEvents = async () => {
    const { data } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });
    if (data) setEvents(data);
  };

  const fetchVolunteers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'volunteer');
    if (data) setVolunteers(data);
  };

  const fetchRegistrations = async () => {
    const { data } = await supabase
      .from('event_registrations')
      .select('*, events(name), profiles(name)');
    if (data) setRegistrations(data);
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('events').insert([
      {
        ...newEvent,
        created_by: profile?.id,
      },
    ]);

    if (!error) {
      setShowCreateEvent(false);
      setNewEvent({
        name: '',
        date: '',
        location: '',
        event_type: EVENT_TYPES[0],
        status: 'upcoming',
      });
      fetchEvents();
    }
  };

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('tasks').insert([newTask]);

    if (!error) {
      setShowAssignTask(false);
      setNewTask({
        event_id: '',
        volunteer_id: '',
        task_name: '',
      });
    }
  };

  const upcomingEvents = events.filter((e) => e.status === 'upcoming');
  const ongoingEvents = events.filter((e) => e.status === 'ongoing');

  const getEventRegistrations = (eventId: string) => {
    return registrations.filter((r) => r.event_id === eventId).length;
  };

  return (
    <div className="min-h-screen bg-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-black">Admin Dashboard</h1>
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
                <p className="text-gray-700 text-sm">Total Volunteers</p>
                <p className="text-3xl font-bold text-black mt-1">{volunteers.length}</p>
              </div>
              <Users className="text-black" size={40} />
            </div>
          </div>

          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm">Total Registrations</p>
                <p className="text-3xl font-bold text-black mt-1">{registrations.length}</p>
              </div>
              <CheckCircle className="text-black" size={40} />
            </div>
          </div>
        </div>

        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setShowCreateEvent(true)}
            className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition-colors"
          >
            <Plus size={18} />
            Create Event
          </button>
          <button
            onClick={() => setShowAssignTask(true)}
            className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition-colors"
          >
            <Plus size={18} />
            Assign Task
          </button>
        </div>

        {showCreateEvent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-50 border-2 border-black rounded-lg p-6 w-full max-w-md">
              <h3 className="text-xl font-bold text-black mb-4">Create New Event</h3>
              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div>
                  <label className="block text-black mb-2 font-semibold">Event Name</label>
                  <input
                    type="text"
                    value={newEvent.name}
                    onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })}
                    className="w-full px-4 py-2 bg-white border border-black rounded text-black"
                    required
                  />
                </div>
                <div>
                  <label className="block text-black mb-2 font-semibold">Date</label>
                  <input
                    type="datetime-local"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="w-full px-4 py-2 bg-white border border-black rounded text-black"
                    required
                  />
                </div>
                <div>
                  <label className="block text-black mb-2 font-semibold">Location</label>
                  <input
                    type="text"
                    value={newEvent.location}
                    onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                    className="w-full px-4 py-2 bg-white border border-black rounded text-black"
                    required
                  />
                </div>
                <div>
                  <label className="block text-black mb-2 font-semibold">Event Type</label>
                  <select
                    value={newEvent.event_type}
                    onChange={(e) => setNewEvent({ ...newEvent, event_type: e.target.value })}
                    className="w-full px-4 py-2 bg-white border border-black rounded text-black"
                  >
                    {EVENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-black mb-2 font-semibold">Status</label>
                  <select
                    value={newEvent.status}
                    onChange={(e) =>
                      setNewEvent({
                        ...newEvent,
                        status: e.target.value as 'upcoming' | 'ongoing' | 'completed',
                      })
                    }
                    className="w-full px-4 py-2 bg-white border border-black rounded text-black"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="flex-1 bg-black text-white py-2 rounded hover:bg-gray-800"
                  >
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateEvent(false)}
                    className="flex-1 bg-gray-400 text-black py-2 rounded hover:bg-gray-500"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showAssignTask && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-50 border-2 border-black rounded-lg p-6 w-full max-w-md">
              <h3 className="text-xl font-bold text-black mb-4">Assign Task to Volunteer</h3>
              <form onSubmit={handleAssignTask} className="space-y-4">
                <div>
                  <label className="block text-black mb-2 font-semibold">Event</label>
                  <select
                    value={newTask.event_id}
                    onChange={(e) => setNewTask({ ...newTask, event_id: e.target.value })}
                    className="w-full px-4 py-2 bg-white border border-black rounded text-black"
                    required
                  >
                    <option value="">Select Event</option>
                    {events.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-black mb-2 font-semibold">Volunteer</label>
                  <select
                    value={newTask.volunteer_id}
                    onChange={(e) => setNewTask({ ...newTask, volunteer_id: e.target.value })}
                    className="w-full px-4 py-2 bg-white border border-black rounded text-black"
                    required
                  >
                    <option value="">Select Volunteer</option>
                    {volunteers.map((volunteer) => (
                      <option key={volunteer.id} value={volunteer.id}>
                        {volunteer.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-black mb-2 font-semibold">Task Name</label>
                  <input
                    type="text"
                    value={newTask.task_name}
                    onChange={(e) => setNewTask({ ...newTask, task_name: e.target.value })}
                    className="w-full px-4 py-2 bg-white border border-black rounded text-black"
                    required
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="submit"
                    className="flex-1 bg-black text-white py-2 rounded hover:bg-gray-800"
                  >
                    Assign
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAssignTask(false)}
                    className="flex-1 bg-gray-400 text-black py-2 rounded hover:bg-gray-500"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <h2 className="text-xl font-bold text-black mb-4">Upcoming Events</h2>
            <div className="space-y-3">
              {upcomingEvents.length === 0 ? (
                <p className="text-gray-600">No upcoming events</p>
              ) : (
                upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-white border border-black rounded p-4"
                  >
                    <h3 className="text-black font-semibold">{event.name}</h3>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-2">
                      <Calendar size={14} />
                      {new Date(event.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-1">
                      <MapPin size={14} />
                      {event.location}
                    </div>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-1">
                      <Users size={14} />
                      {getEventRegistrations(event.id)} registrations
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <h2 className="text-xl font-bold text-black mb-4">Ongoing Events</h2>
            <div className="space-y-3">
              {ongoingEvents.length === 0 ? (
                <p className="text-gray-600">No ongoing events</p>
              ) : (
                ongoingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-white border border-black rounded p-4"
                  >
                    <h3 className="text-black font-semibold">{event.name}</h3>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-2">
                      <Calendar size={14} />
                      {new Date(event.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-1">
                      <MapPin size={14} />
                      {event.location}
                    </div>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-1">
                      <Users size={14} />
                      {getEventRegistrations(event.id)} registrations
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
          <h2 className="text-xl font-bold text-black mb-4">Attendance Dashboard</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black">
                  <th className="text-left text-black pb-2 font-semibold">Event</th>
                  <th className="text-left text-black pb-2 font-semibold">Type</th>
                  <th className="text-left text-black pb-2 font-semibold">Date</th>
                  <th className="text-left text-black pb-2 font-semibold">Registrations</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id} className="border-b border-gray-300">
                    <td className="text-black py-3">{event.name}</td>
                    <td className="text-gray-700 py-3">{event.event_type}</td>
                    <td className="text-gray-700 py-3">
                      {new Date(event.date).toLocaleDateString()}
                    </td>
                    <td className="text-black py-3">{getEventRegistrations(event.id)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
