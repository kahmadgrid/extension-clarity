import React, { useState, useEffect } from 'react';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(d) {
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatTime(d) {
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function Header() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="animate-fade-in flex items-end justify-between px-1 pb-1">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">
          Clarity
          <span className="ml-1.5 font-light text-coral">Tab</span>
        </h1>
        <p className="mt-1 text-text-secondary text-sm">
          {getGreeting()} — let's make today count.
        </p>
      </div>
      <div className="text-right">
        <p className="text-3xl font-bold tabular-nums text-text-primary tracking-tight">
          {formatTime(now)}
        </p>
        <p className="text-sm text-text-secondary mt-0.5">{formatDate(now)}</p>
      </div>
    </header>
  );
}
