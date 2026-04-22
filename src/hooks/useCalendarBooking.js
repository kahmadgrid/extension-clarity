import { useState, useCallback } from 'react';

const BACKEND_URL = 'http://localhost:3001';

export function useCalendarBooking() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [authToken, setAuthToken] = useState(null);

  // Initialize auth with Google token
  const initializeAuth = useCallback(async (googleToken) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${BACKEND_URL}/api/calendar/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ googleToken }),
      });

      if (!response.ok) {
        throw new Error('Authentication failed');
      }

      const data = await response.json();
      setAuthToken(data.token);
      return data.token;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Check availability for multiple users
  const checkAvailability = useCallback(async (userEmails, startDate, endDate, duration) => {
    if (!authToken) {
      throw new Error('Not authenticated');
    }

    try {
      setLoading(true);
      setError(null);
      setAvailableSlots([]);

      const response = await fetch(`${BACKEND_URL}/api/calendar/availability`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          userEmails,
          startDate,
          endDate,
          duration,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to check availability');
      }

      const data = await response.json();
      setAvailableSlots(data.availableSlots || []);
      return data.availableSlots;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  // Book a meeting
  const bookMeeting = useCallback(async (attendees, startTime, endTime, title, description = '') => {
    if (!authToken) {
      throw new Error('Not authenticated');
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${BACKEND_URL}/api/calendar/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          attendees,
          startTime,
          endTime,
          title,
          description,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to book meeting');
      }

      const data = await response.json();
      return data.meeting;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  // Select a time slot
  const selectSlot = useCallback((slot) => {
    setSelectedSlot(slot);
  }, []);

  // Clear selected slot
  const clearSlot = useCallback(() => {
    setSelectedSlot(null);
  }, []);

  // Reset state
  const reset = useCallback(() => {
    setAvailableSlots([]);
    setSelectedSlot(null);
    setError(null);
  }, []);

  return {
    loading,
    error,
    availableSlots,
    selectedSlot,
    authToken,
    initializeAuth,
    checkAvailability,
    bookMeeting,
    selectSlot,
    clearSlot,
    reset,
  };
}
