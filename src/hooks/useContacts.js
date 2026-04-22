import { useState, useCallback } from 'react';

const BACKEND_URL = 'http://localhost:3001';

export function useContacts() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [authToken, setAuthToken] = useState(null);

  // Set auth token (from useCalendarBooking)
  const setAuth = useCallback((token) => {
    setAuthToken(token);
  }, []);

  // Fetch all contacts
  const fetchContacts = useCallback(async (pageSize = 50) => {
    if (!authToken) {
      throw new Error('Not authenticated');
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${BACKEND_URL}/api/contacts?pageSize=${pageSize}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch contacts');
      }

      const data = await response.json();
      setContacts(data.contacts || []);
      return data.contacts;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  // Search contacts
  const searchContacts = useCallback(async (query) => {
    if (!authToken) {
      throw new Error('Not authenticated');
    }

    if (!query || query.trim().length < 2) {
      setSearchResults([]);
      return [];
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${BACKEND_URL}/api/contacts/search?q=${encodeURIComponent(query.trim())}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to search contacts');
      }

      const data = await response.json();
      setSearchResults(data.contacts || []);
      return data.contacts;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  // Get contact by email
  const getContactByEmail = useCallback(async (email) => {
    if (!authToken) {
      throw new Error('Not authenticated');
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${BACKEND_URL}/api/contacts/email/${encodeURIComponent(email)}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get contact');
      }

      const data = await response.json();
      return data.contact;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  // Clear search results
  const clearSearch = useCallback(() => {
    setSearchResults([]);
  }, []);

  // Reset state
  const reset = useCallback(() => {
    setContacts([]);
    setSearchResults([]);
    setError(null);
  }, []);

  return {
    loading,
    error,
    contacts,
    searchResults,
    authToken,
    setAuth,
    fetchContacts,
    searchContacts,
    getContactByEmail,
    clearSearch,
    reset,
  };
}
