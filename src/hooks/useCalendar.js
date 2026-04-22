import { useState, useCallback } from 'react';


const SCOPES = 'https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/contacts.readonly';

export function useCalendar() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);
  const [token, setToken] = useState(null);

  const fetchEvents = useCallback(async (token) => {
    setLoading(true);
    setError(null);
    try {
      const now = new Date();
      const timeMin = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 6);
      const timeMax = end.toISOString();

      const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${timeMin}&timeMax=${timeMax}&singleEvents=true&orderBy=startTime`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Failed to fetch calendar events');

      const data = await res.json();
      const mapped = (data.items || []).map((e) => ({
        id: e.id,
        title: e.summary || 'Untitled Event',
        start: e.start?.dateTime || e.start?.date,
        end: e.end?.dateTime || e.end?.date,
        allDay: !e.start?.dateTime,
        color: e.colorId,
        location: e.location,
      }));

      setEvents(mapped);
      setConnected(true);
      setToken(token);
    } catch (err) {
      setError(err.message);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const connect = useCallback(() => {
    if (typeof chrome === 'undefined' || !chrome.identity) {
      setEvents(getDemoEvents());
      setConnected(true);
      return;
    }

    setLoading(true);
    setError(null);

    // const redirectUrl = chrome.identity.getRedirectURL();
    // const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    // authUrl.searchParams.set('client_id', CLIENT_ID);
    // authUrl.searchParams.set('response_type', 'token');
    // authUrl.searchParams.set('redirect_uri', redirectUrl);
    // authUrl.searchParams.set('scope', SCOPES);
    // authUrl.searchParams.set('prompt', 'consent');

    chrome.identity.getAuthToken({ interactive: true }, (token) => {
      if (chrome.runtime.lastError || !token) {
        console.error(chrome.runtime.lastError);
        return;
      }
    
      fetchEvents(token);
    });
  }, [fetchEvents]);

  return { events, loading, error, connected, token, connect };
}

function getDemoEvents() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return [
    {
      id: 'demo-1',
      title: 'Team Standup',
      start: new Date(today.getTime() + 9 * 3600000).toISOString(),
      end: new Date(today.getTime() + 9.5 * 3600000).toISOString(),
      allDay: false,
    },
    {
      id: 'demo-2',
      title: 'Design Review',
      start: new Date(today.getTime() + 14 * 3600000).toISOString(),
      end: new Date(today.getTime() + 15 * 3600000).toISOString(),
      allDay: false,
    },
    {
      id: 'demo-3',
      title: 'Sprint Planning',
      start: new Date(today.getTime() + 86400000 + 10 * 3600000).toISOString(),
      end: new Date(today.getTime() + 86400000 + 11 * 3600000).toISOString(),
      allDay: false,
    },
    {
      id: 'demo-4',
      title: 'Lunch with Alex',
      start: new Date(today.getTime() + 2 * 86400000 + 12 * 3600000).toISOString(),
      end: new Date(today.getTime() + 2 * 86400000 + 13 * 3600000).toISOString(),
      allDay: false,
    },
  ];
}
