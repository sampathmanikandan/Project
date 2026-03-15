import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  role: 'admin' | 'volunteer' | 'participant';
  name: string;
  age?: number;
  phone?: string;
  interested_event_types?: string[];
  created_at: string;
};

export type Event = {
  id: string;
  name: string;
  date: string;
  location: string;
  event_type: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  created_by?: string;
  created_at: string;
};

export type Task = {
  id: string;
  event_id: string;
  volunteer_id: string;
  task_name: string;
  status: 'pending' | 'completed';
  created_at: string;
};

export type EventRegistration = {
  id: string;
  event_id: string;
  participant_id: string;
  registered_at: string;
};
