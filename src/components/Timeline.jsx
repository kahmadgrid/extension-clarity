import React, { useMemo } from 'react';

function formatTimelineTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatTimelineDate(iso) {
  const d = new Date(iso);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = Math.round((target - today) / 86400000);

  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function isNowOrPast(iso) {
  return new Date(iso) <= new Date();
}

function isUpcoming(iso) {
  const diff = new Date(iso) - new Date();
  return diff > 0 && diff < 3600000;
}

export default function Timeline({ tasks, events }) {
  const items = useMemo(() => {
    const taskItems = tasks
      .filter((t) => t.due && !t.done)
      .map((t) => ({
        id: `task-${t.id}`,
        title: t.text,
        time: t.due,
        type: 'task',
        priority: t.priority,
      }));

    const eventItems = events.map((e) => ({
      id: `event-${e.id}`,
      title: e.title,
      time: e.start,
      endTime: e.end,
      type: 'event',
      allDay: e.allDay,
      location: e.location,
    }));

    return [...taskItems, ...eventItems].sort(
      (a, b) => new Date(a.time) - new Date(b.time)
    );
  }, [tasks, events]);

  const grouped = useMemo(() => {
    const g = {};
    items.forEach((item) => {
      const key = formatTimelineDate(item.time);
      if (!g[key]) g[key] = [];
      g[key].push(item);
    });
    return Object.entries(g);
  }, [items]);

  return (
    <div className="bg-surface rounded-2xl shadow-soft p-5 flex flex-col h-full border border-border/50">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-6 rounded-full bg-blue" />
          <h2 className="text-base font-semibold text-text-primary">Timeline</h2>
        </div>
        <span className="text-xs font-medium text-blue bg-blue-bg px-2.5 py-1 rounded-full ring-1 ring-blue/20">
          {items.length} upcoming
        </span>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {items.length === 0 ? (
          <div className="text-center py-10">
            <div className="w-12 h-12 rounded-2xl bg-surface-raised border border-border flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
              </svg>
            </div>
            <p className="text-text-secondary text-sm">No upcoming items</p>
            <p className="text-text-muted text-xs mt-0.5">Add tasks with due dates or connect your calendar</p>
          </div>
        ) : (
          <div className="space-y-5">
            {grouped.map(([day, dayItems], groupIdx) => (
              <div key={day} className="animate-fade-in-up" style={{ animationDelay: `${groupIdx * 100}ms` }}>
                <div className="flex items-center gap-3 mb-3">
                  <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md ${
                    day === 'Today'
                      ? 'text-coral bg-coral-bg ring-1 ring-coral/20'
                      : day === 'Tomorrow'
                      ? 'text-gold bg-gold-bg ring-1 ring-gold/20'
                      : 'text-text-secondary bg-surface-raised ring-1 ring-border'
                  }`}>
                    {day}
                  </span>
                  <div className="flex-1 h-px bg-border/50" />
                </div>

                <div className="relative pl-6">
                  <div className="absolute left-[9px] top-2 bottom-2 w-px bg-gradient-to-b from-border-light via-border/40 to-transparent" />

                  {dayItems.map((item, i) => {
                    const past = isNowOrPast(item.time);
                    const upcoming = isUpcoming(item.time);

                    return (
                      <div
                        key={item.id}
                        className="relative mb-3.5 last:mb-0 animate-slide-in"
                        style={{ animationDelay: `${(groupIdx * 5 + i) * 50}ms` }}
                      >
                        <div className={`absolute -left-6 top-1.5 w-[11px] h-[11px] rounded-full border-2 transition-all duration-300 ${
                          upcoming
                            ? 'border-coral bg-coral shadow-glow-coral scale-125'
                            : past
                            ? 'border-border bg-border'
                            : item.type === 'task'
                            ? 'border-coral bg-coral-bg'
                            : 'border-teal bg-teal-bg'
                        }`} />

                        <div className={`rounded-xl p-3.5 transition-all duration-200 hover:scale-[1.01] ring-1 ${
                          upcoming
                            ? 'bg-coral-bg ring-coral/25 shadow-glow-coral'
                            : past
                            ? 'bg-surface-raised/40 ring-border/30'
                            : item.type === 'task'
                            ? 'bg-surface-raised ring-border/50 hover:ring-coral/30'
                            : 'bg-surface-raised ring-border/50 hover:ring-teal/30'
                        }`}>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ring-1 ${
                                  item.type === 'task'
                                    ? 'bg-coral-bg text-coral ring-coral/20'
                                    : 'bg-teal-bg text-teal ring-teal/20'
                                }`}>
                                  {item.type === 'task' ? (
                                    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                  ) : (
                                    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                                    </svg>
                                  )}
                                  {item.type}
                                </span>
                                {item.priority && (
                                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold ring-1 ${
                                    item.priority === 'high' ? 'bg-coral-bg text-coral ring-coral/20' :
                                    item.priority === 'medium' ? 'bg-gold-bg text-gold ring-gold/20' :
                                    'bg-teal-bg text-teal ring-teal/20'
                                  }`}>
                                    {item.priority}
                                  </span>
                                )}
                              </div>
                              <p className={`text-sm font-medium mt-1.5 leading-snug ${
                                past ? 'text-text-muted' : 'text-text-primary'
                              }`}>
                                {item.title}
                              </p>
                              {item.location && (
                                <p className="text-xs text-text-muted mt-0.5 truncate">
                                  {item.location}
                                </p>
                              )}
                            </div>
                            <div className="text-right flex-shrink-0">
                              <p className={`text-xs font-semibold tabular-nums ${
                                upcoming ? 'text-coral' : past ? 'text-text-muted' : 'text-text-secondary'
                              }`}>
                                {item.allDay ? 'All day' : formatTimelineTime(item.time)}
                              </p>
                              {upcoming && (
                                <span className="text-[10px] font-bold text-coral animate-pulse">soon</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
