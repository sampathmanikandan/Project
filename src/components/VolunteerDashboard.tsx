import { useState, useEffect } from 'react';
import { supabase, Task } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, CheckCircle, Clock, LogOut } from 'lucide-react';

type TaskWithEvent = Task & {
  events: {
    name: string;
    date: string;
    location: string;
  };
};

export default function VolunteerDashboard() {
  const { profile, signOut } = useAuth();
  const [tasks, setTasks] = useState<TaskWithEvent[]>([]);

  useEffect(() => {
    fetchTasks();
  }, [profile]);

  const fetchTasks = async () => {
    if (!profile) return;

    const { data } = await supabase
      .from('tasks')
      .select('*, events(name, date, location)')
      .eq('volunteer_id', profile.id)
      .order('created_at', { ascending: false });

    if (data) setTasks(data as TaskWithEvent[]);
  };

  const updateTaskStatus = async (taskId: string, status: 'pending' | 'completed') => {
    const { error } = await supabase
      .from('tasks')
      .update({ status })
      .eq('id', taskId);

    if (!error) {
      fetchTasks();
    }
  };

  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  return (
    <div className="min-h-screen bg-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-black">Volunteer Dashboard</h1>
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm">Pending Tasks</p>
                <p className="text-3xl font-bold text-black mt-1">{pendingTasks.length}</p>
              </div>
              <Clock className="text-black" size={40} />
            </div>
          </div>

          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-700 text-sm">Completed Tasks</p>
                <p className="text-3xl font-bold text-black mt-1">{completedTasks.length}</p>
              </div>
              <CheckCircle className="text-black" size={40} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <h2 className="text-xl font-bold text-black mb-4 flex items-center gap-2">
              <Clock size={24} className="text-black" />
              Pending Tasks
            </h2>
            <div className="space-y-3">
              {pendingTasks.length === 0 ? (
                <p className="text-gray-600">No pending tasks</p>
              ) : (
                pendingTasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-white border border-black rounded p-4"
                  >
                    <h3 className="text-black font-semibold">{task.task_name}</h3>
                    <p className="text-gray-700 text-sm mt-2">
                      Event: {task.events.name}
                    </p>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-1">
                      <Calendar size={14} />
                      {new Date(task.events.date).toLocaleDateString()}
                    </div>
                    <button
                      onClick={() => updateTaskStatus(task.id, 'completed')}
                      className="mt-3 w-full bg-black text-white py-2 rounded hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle size={18} />
                      Mark as Completed
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-gray-50 border-2 border-black rounded-lg p-6">
            <h2 className="text-xl font-bold text-black mb-4 flex items-center gap-2">
              <CheckCircle size={24} className="text-black" />
              Completed Tasks
            </h2>
            <div className="space-y-3">
              {completedTasks.length === 0 ? (
                <p className="text-gray-600">No completed tasks yet</p>
              ) : (
                completedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-white border border-green-600 rounded p-4"
                  >
                    <h3 className="text-black font-semibold">{task.task_name}</h3>
                    <p className="text-gray-700 text-sm mt-2">
                      Event: {task.events.name}
                    </p>
                    <div className="flex items-center gap-2 text-gray-700 text-sm mt-1">
                      <Calendar size={14} />
                      {new Date(task.events.date).toLocaleDateString()}
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-green-600">
                      <CheckCircle size={18} />
                      <span className="text-sm">Completed</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 bg-gray-50 border-2 border-black rounded-lg p-6">
          <h2 className="text-xl font-bold text-black mb-4">All Tasks</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-black">
                  <th className="text-left text-black pb-2 font-semibold">Task</th>
                  <th className="text-left text-black pb-2 font-semibold">Event</th>
                  <th className="text-left text-black pb-2 font-semibold">Date</th>
                  <th className="text-left text-black pb-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id} className="border-b border-gray-300">
                    <td className="text-black py-3">{task.task_name}</td>
                    <td className="text-gray-700 py-3">{task.events.name}</td>
                    <td className="text-gray-700 py-3">
                      {new Date(task.events.date).toLocaleDateString()}
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-3 py-1 rounded text-sm font-semibold ${
                          task.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {task.status}
                      </span>
                    </td>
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
