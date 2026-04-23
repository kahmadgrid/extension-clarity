import React from 'react';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import Tasks from './components/Tasks';
import CalendarEvents from './components/CalendarEvents';
import Timeline from './components/Timeline';
import Shortcuts from './components/Shortcuts';
import { useStorage } from './hooks/useStorage';
import { useCalendar } from './hooks/useCalendar';

export default function App() {
  const [tasks] = useStorage('clarity_tasks', []);
  const calendar = useCalendar();

  const pending = tasks.filter((t) => !t.done).length;
  const completed = tasks.filter((t) => t.done).length;
  const todayEvents = calendar.events.filter((e) => {
    const d = new Date(e.start);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }).length;
  const highPriority = tasks.filter((t) => !t.done && t.priority === 'high').length;

  return (
    <div className="min-h-screen bg-base px-5 py-5 lg:px-8 lg:py-6 animate-fade-in">
      <div className="max-w-[1440px] mx-auto flex flex-col gap-5 h-[calc(100vh-3rem)]">
        <Header />

        <SearchBar />

        <div className="mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          <Shortcuts />
        </div>
{/* 
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          <StatCard label="Pending" value={pending} color="coral" />
          <StatCard label="Completed" value={completed} color="teal" />
          <StatCard label="Events Today" value={todayEvents} color="blue" />
          <StatCard label="High Priority" value={highPriority} color="gold" />
        </div> */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1 min-h-0">
          <div className="lg:col-span-1 min-h-0 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <Tasks />
          </div>
          <div className="lg:col-span-1 min-h-0 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
            <Timeline tasks={tasks} events={calendar.events} />
          </div>
          <div className="lg:col-span-1 min-h-0 animate-fade-in-up" style={{ animationDelay: '500ms' }}>
            <CalendarEvents />
          </div>
        </div>
      </div>
    </div>
  );
}

const COLOR_MAP = {
  coral: {
    bg: 'bg-coral-bg',
    text: 'text-coral',
    ring: 'ring-coral/20',
    dot: 'bg-coral',
  },
  teal: {
    bg: 'bg-teal-bg',
    text: 'text-teal',
    ring: 'ring-teal/20',
    dot: 'bg-teal',
  },
  blue: {
    bg: 'bg-blue-bg',
    text: 'text-blue',
    ring: 'ring-blue/20',
    dot: 'bg-blue',
  },
  gold: {
    bg: 'bg-gold-bg',
    text: 'text-gold',
    ring: 'ring-gold/20',
    dot: 'bg-gold',
  },
};

function StatCard({ label, value, color }) {
  const c = COLOR_MAP[color];
  return (
    <div className={`${c.bg} rounded-2xl p-4 flex items-center gap-3.5 ring-1 ${c.ring} hover:ring-2 transition-all duration-300 hover:scale-[1.02] cursor-default`}>
      <div className={`w-2 h-8 rounded-full ${c.dot}`} />
      <div>
        <p className={`text-2xl font-bold tabular-nums leading-none ${c.text}`}>{value}</p>
        <p className="text-[11px] text-text-muted mt-1 leading-tight">{label}</p>
      </div>
    </div>
  );
}
