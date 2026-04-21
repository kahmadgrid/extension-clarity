import React, { useState } from 'react';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    window.location.href = `https://www.google.com/search?q=${encodeURIComponent(q)}`;
  };

  return (
    <form
      onSubmit={handleSearch}
      className={`animate-fade-in-up flex items-center gap-3 bg-surface rounded-2xl px-5 py-3.5 border transition-all duration-300 ${
        focused
          ? 'border-border-light shadow-soft-lg ring-1 ring-border-light'
          : 'border-border/50 shadow-soft hover:border-border-light'
      }`}
    >
      <svg className={`w-5 h-5 flex-shrink-0 transition-colors duration-200 ${focused ? 'text-text-secondary' : 'text-text-muted'}`} viewBox="0 0 24 24" fill="none">
        <path d="M2.75 12C2.75 6.89 6.89 2.75 12 2.75S21.25 6.89 21.25 12 17.11 21.25 12 21.25 2.75 17.11 2.75 12Z" stroke="#4285F4" strokeWidth="1.5" />
        <path d="M12 2.75c-1.5 0-4.25 3.5-4.25 9.25S10.5 21.25 12 21.25" stroke="#EA4335" strokeWidth="1.5" />
        <path d="M12 2.75c1.5 0 4.25 3.5 4.25 9.25S13.5 21.25 12 21.25" stroke="#34A853" strokeWidth="1.5" />
        <path d="M3.25 9h17.5M3.25 15h17.5" stroke="#FBBC05" strokeWidth="1.5" />
      </svg>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search Google or type a URL"
        className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
      />

      {query && (
        <button
          type="button"
          onClick={() => setQuery('')}
          className="p-1 rounded-lg hover:bg-surface-overlay text-text-muted hover:text-text-secondary transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}

      <button
        type="submit"
        className="p-1.5 rounded-lg hover:bg-surface-overlay text-text-muted hover:text-text-secondary transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      </button>
    </form>
  );
}
