import React, { useState } from 'react';
import { useCalendar } from '../hooks/useCalendar';
import Booking from './Booking';

function formatEventTime(isoStr, allDay) {
  if (allDay) return 'All day';
  return new Date(isoStr).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function groupByDay(events) {
  const groups = {};
  events.forEach((e) => {
    const d = new Date(e.start);
    const key = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    if (!groups[key]) groups[key] = [];
    groups[key].push(e);
  });
  return Object.entries(groups);
}

const DAY_STYLES = [
  { border: 'border-l-coral', dot: 'bg-coral', card: 'bg-coral-bg ring-coral/15' },
  { border: 'border-l-teal', dot: 'bg-teal', card: 'bg-teal-bg ring-teal/15' },
  { border: 'border-l-blue', dot: 'bg-blue', card: 'bg-blue-bg ring-blue/15' },
  { border: 'border-l-gold', dot: 'bg-gold', card: 'bg-gold-bg ring-gold/15' },
  { border: 'border-l-green', dot: 'bg-green', card: 'bg-green-bg ring-green/15' },
  { border: 'border-l-purple', dot: 'bg-purple', card: 'bg-purple-bg ring-purple/15' },
];

export default function CalendarEvents() {
  const [activeTab, setActiveTab] = useState('events');
  const { events, loading, error, connected, connect, token } = useCalendar();

  return (
    <div className="bg-surface rounded-2xl shadow-soft p-5 flex flex-col h-full border border-border/50">
      {/* Tab Navigation */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-6 rounded-full bg-teal" />
          <h2 className="text-base font-semibold text-text-primary">Calendar</h2>
        </div>
        {connected && activeTab === 'events' && (
          <span className="text-xs font-medium text-teal bg-teal-bg px-2.5 py-1 rounded-full ring-1 ring-teal/20">
            {events.length} events
          </span>
        )}
      </div>

      <div className="flex gap-2 mb-4 border-b border-border/50">
        <button 
          className={`pb-2 px-1 text-sm font-medium transition-colors ${
            activeTab === 'events' 
              ? 'border-b-2 border-teal text-teal' 
              : 'text-text-muted hover:text-text-primary'
          }`}
          onClick={() => setActiveTab('events')}
        >
          Events
        </button>
        <button 
          className={`pb-2 px-1 text-sm font-medium transition-colors ${
            activeTab === 'booking' 
              ? 'border-b-2 border-teal text-teal' 
              : 'text-text-muted hover:text-text-primary'
          }`}
          onClick={() => setActiveTab('booking')}
        >
          Book Meeting
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'events' && (
        <>
          {!connected ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-surface-raised border border-border flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-teal" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
              </div>
              <p className="text-sm text-text-primary font-medium mb-1">
                Connect Google Calendar
              </p>
              <p className="text-xs text-text-muted mb-5">
                See your upcoming events right here
              </p>
              <button
                onClick={connect}
                disabled={loading}
                className="bg-teal hover:bg-teal-muted text-base font-semibold px-6 py-2.5 rounded-xl text-sm transition-all duration-200 hover:shadow-glow-teal active:scale-95 disabled:opacity-50"
              >
                {loading ? 'Connecting...' : 'Connect Calendar'}
              </button>
              {error && (
                <p className="text-xs text-coral mt-3">{error}</p>
              )}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto scrollbar-thin space-y-4">
              {loading && (
                <div className="flex items-center justify-center py-8">
                  <div className="w-7 h-7 border-2 border-teal/20 border-t-teal rounded-full animate-spin" />
                </div>
              )}

              {!loading && events.length === 0 && (
                <div className="text-center py-10">
                  <div className="w-12 h-12 rounded-2xl bg-surface-raised border border-border flex items-center justify-center mx-auto mb-3">
                    <svg className="w-6 h-6 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                    </svg>
                  </div>
                  <p className="text-text-secondary text-sm">No upcoming events</p>
                  <p className="text-text-muted text-xs mt-0.5">Next 5 days are clear</p>
                </div>
              )}

              {!loading &&
                groupByDay(events).map(([day, dayEvents], groupIdx) => {
                  const style = DAY_STYLES[groupIdx % DAY_STYLES.length];
                  return (
                    <div key={day} className="animate-fade-in-up" style={{ animationDelay: `${groupIdx * 80}ms` }}>
                      <p className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2 flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                        {day}
                      </p>
                      <div className="space-y-2">
                        {dayEvents.map((event, i) => (
                          <div
                            key={event.id}
                            className={`border-l-[3px] ${style.border} ${style.card} ring-1 rounded-xl p-3.5 hover:ring-2 transition-all duration-200 hover:scale-[1.01] animate-slide-in`}
                            style={{ animationDelay: `${(groupIdx * 3 + i) * 60}ms` }}
                          >
                            <p className="text-sm font-semibold text-text-primary leading-snug">
                              {event.title}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <svg className="w-3 h-3 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span className="text-xs text-text-secondary">
                                {formatEventTime(event.start, event.allDay)}
                                {!event.allDay && event.end && (
                                  <> — {formatEventTime(event.end, false)}</>
                                )}
                              </span>
                            </div>
                            {event.location && (
                              <div className="flex items-center gap-2 mt-1">
                                <svg className="w-3 h-3 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                                </svg>
                                <span className="text-xs text-text-secondary truncate">{event.location}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </>
      )}

      {activeTab === 'booking' && (
        <Booking calendar={{ connected, token, connect, loading, error }} />
      )}
    </div>
  );
}
