import React, { useState, useEffect } from 'react';
import { useCalendarBooking } from '../hooks/useCalendarBooking';
import { useContacts } from '../hooks/useContacts';
import ContactSelector from './ContactSelector';

export default function Booking({ calendar }) {
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [duration, setDuration] = useState(30);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingDescription, setMeetingDescription] = useState('');
  const [step, setStep] = useState('setup'); // 'setup', 'slots', 'booking'
  
  const {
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
  } = useCalendarBooking();

  const { setAuth } = useContacts();

  // Set dates to reasonable defaults
  useEffect(() => {
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    setStartDate(today.toISOString().split('T')[0]);
    setEndDate(nextWeek.toISOString().split('T')[0]);
  }, []);

  // Initialize auth when calendar is connected
  useEffect(() => {
    if (calendar.connected && calendar.token && !authToken) {
      initializeAuth(calendar.token).then(token => {
        setAuth(token);
      }).catch(err => {
        console.error('Auth initialization failed:', err);
      });
    }
  }, [calendar.connected, calendar.token, authToken, initializeAuth, setAuth]);

  const handleFindSlots = async () => {
    if (selectedContacts.length === 0) {
      alert('Please add at least one attendee');
      return;
    }

    if (!startDate || !endDate) {
      alert('Please select date range');
      return;
    }

    try {
      const emails = selectedContacts.map(contact => contact.email);
      await checkAvailability(emails, startDate, endDate, duration);
      setStep('slots');
    } catch (err) {
      console.error('Failed to check availability:', err);
    }
  };

  const handleSelectSlot = (slot) => {
    selectSlot(slot);
    setStep('booking');
  };

  const handleBookMeeting = async () => {
    if (!selectedSlot || !meetingTitle.trim()) {
      alert('Please select a time slot and enter meeting title');
      return;
    }

    try {
      const attendees = selectedContacts.map(contact => contact.email);
      const meeting = await bookMeeting(
        attendees,
        selectedSlot.start,
        selectedSlot.end,
        meetingTitle.trim(),
        meetingDescription.trim()
      );

      alert(`Meeting booked successfully!\\n\\nMeeting Link: ${meeting.meetLink || 'No video link'}\\nCalendar Link: ${meeting.link}`);
      
      // Reset form
      reset();
      setSelectedContacts([]);
      setMeetingTitle('');
      setMeetingDescription('');
      setStep('setup');
    } catch (err) {
      console.error('Failed to book meeting:', err);
    }
  };

  const formatDateTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  if (!calendar.connected) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-teal-bg flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-text-primary mb-2">Connect Calendar</h3>
        <p className="text-text-muted text-sm mb-4">Connect your Google Calendar to book meetings</p>
        <button
          onClick={calendar.connect}
          className="bg-teal text-white px-6 py-2 rounded-lg hover:bg-teal/90 transition-colors"
        >
          Connect Google Calendar
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Step Indicator */}
      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-border/50">
        <div className={`flex items-center gap-2 ${step === 'setup' ? 'text-teal' : 'text-text-muted'}`}>
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
            step === 'setup' ? 'bg-teal text-white' : 'bg-border text-text-muted'
          }`}>
            1
          </div>
          <span className="text-sm font-medium">Setup</span>
        </div>
        <div className="w-8 h-px bg-border"></div>
        <div className={`flex items-center gap-2 ${step === 'slots' ? 'text-teal' : 'text-text-muted'}`}>
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
            step === 'slots' ? 'bg-teal text-white' : 'bg-border text-text-muted'
          }`}>
            2
          </div>
          <span className="text-sm font-medium">Available Slots</span>
        </div>
        <div className="w-8 h-px bg-border"></div>
        <div className={`flex items-center gap-2 ${step === 'booking' ? 'text-teal' : 'text-text-muted'}`}>
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
            step === 'booking' ? 'bg-teal text-white' : 'bg-border text-text-muted'
          }`}>
            3
          </div>
          <span className="text-sm font-medium">Book</span>
        </div>
      </div>

      {/* Step 1: Setup */}
      {step === 'setup' && (
        <div className="flex-1 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Add Attendees
            </label>
            <ContactSelector
              selectedContacts={selectedContacts}
              onContactsChange={setSelectedContacts}
              maxContacts={10}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal/20 focus:border-teal bg-surface"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal/20 focus:border-teal bg-surface"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Meeting Duration
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal/20 focus:border-teal bg-surface"
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>1 hour</option>
              <option value={90}>1.5 hours</option>
              <option value={120}>2 hours</option>
            </select>
          </div>

          <button
            onClick={handleFindSlots}
            disabled={loading || selectedContacts.length === 0}
            className="w-full bg-teal text-white px-4 py-3 rounded-lg hover:bg-teal/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? 'Finding Available Slots...' : 'Find Available Slots'}
          </button>

          {error && (
            <div className="text-red text-sm bg-red-bg/10 px-3 py-2 rounded-lg border border-red/20">
              {error}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Available Slots */}
      {step === 'slots' && (
        <div className="flex-1 space-y-4 overflow-y-auto">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-text-primary">
              Available Time Slots
            </h3>
            <button
              onClick={() => setStep('setup')}
              className="text-teal hover:text-teal/90 text-sm font-medium"
            >
              ← Back to Setup
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-2 border-teal/30 border-t-teal rounded-full animate-spin"></div>
            </div>
          ) : availableSlots.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-border flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="text-lg font-medium text-text-primary mb-2">No Available Slots</h4>
              <p className="text-text-muted text-sm mb-4">
                No common available time slots found for the selected dates and attendees.
              </p>
              <button
                onClick={() => setStep('setup')}
                className="bg-teal text-white px-6 py-2 rounded-lg hover:bg-teal/90 transition-colors"
              >
                Try Different Dates
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {availableSlots.map((slot, index) => (
                <button
                  key={index}
                  onClick={() => handleSelectSlot(slot)}
                  className="p-4 border border-border rounded-lg hover:border-teal hover:bg-teal-bg/20 transition-all text-left group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-text-primary group-hover:text-teal">
                        {formatDateTime(slot.start)}
                      </div>
                      <div className="text-sm text-text-muted">
                        {formatTime(slot.start)} - {formatTime(slot.end)} ({slot.duration} min)
                      </div>
                    </div>
                    <div className="w-2 h-2 rounded-full bg-teal opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {error && (
            <div className="text-red text-sm bg-red-bg/10 px-3 py-2 rounded-lg border border-red/20">
              {error}
            </div>
          )}
        </div>
      )}

      {/* Step 3: Booking */}
      {step === 'booking' && selectedSlot && (
        <div className="flex-1 space-y-4 overflow-y-auto">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-text-primary">
              Book Meeting
            </h3>
            <button
              onClick={() => setStep('slots')}
              className="text-teal hover:text-teal/90 text-sm font-medium"
            >
              ← Back to Slots
            </button>
          </div>

          <div className="bg-teal-bg/20 p-4 rounded-lg border border-teal/20">
            <div className="font-medium text-text-primary mb-1">Selected Time</div>
            <div className="text-teal font-medium">
              {formatDateTime(selectedSlot.start)}
            </div>
            <div className="text-sm text-text-muted">
              {formatTime(selectedSlot.start)} - {formatTime(selectedSlot.end)} ({selectedSlot.duration} min)
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Meeting Title *
            </label>
            <input
              type="text"
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              placeholder="Team Standup, Design Review, etc."
              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal/20 focus:border-teal bg-surface"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Description (Optional)
            </label>
            <textarea
              value={meetingDescription}
              onChange={(e) => setMeetingDescription(e.target.value)}
              placeholder="Agenda, meeting notes, etc."
              rows={3}
              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal/20 focus:border-teal bg-surface resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Attendees
            </label>
            <div className="space-y-2">
              {selectedContacts.map(contact => (
                <div key={contact.email} className="flex items-center gap-3 text-sm">
                  {contact.photo ? (
                    <img src={contact.photo} alt={contact.name} className="w-6 h-6 rounded-full" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-teal/30 flex items-center justify-center">
                      <span className="text-xs font-medium text-teal">
                        {contact.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div>
                    <div className="font-medium text-text-primary">{contact.name}</div>
                    <div className="text-text-muted">{contact.email}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleBookMeeting}
            disabled={loading || !meetingTitle.trim()}
            className="w-full bg-teal text-white px-4 py-3 rounded-lg hover:bg-teal/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {loading ? 'Booking Meeting...' : 'Book Meeting'}
          </button>

          {error && (
            <div className="text-red text-sm bg-red-bg/10 px-3 py-2 rounded-lg border border-red/20">
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
