const { google } = require('googleapis');

class GoogleCalendarService {
  constructor() {
    this.calendar = google.calendar({ version: 'v3' });
  }

  // Get OAuth2 client with user's access token
  getAuthClient(accessToken) {
    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: accessToken });
    return oauth2Client;
  }

  // Check availability for multiple users
  async checkAvailability(userEmails, startDate, endDate, duration) {
    try {
      const auth = this.getAuthClient(userEmails[0].accessToken); // Use first user's token
      
      const freeBusyQuery = {
        timeMin: new Date(startDate).toISOString(),
        timeMax: new Date(endDate).toISOString(),
        items: userEmails.map(user => ({ id: user.email })),
        calendarExpansionMax: 50,
      };

      const result = await this.calendar.freebusy.query({
        auth,
        resource: freeBusyQuery,
      });

      return this.calculateAvailableSlots(result.data, duration, startDate, endDate);
    } catch (error) {
      console.error('Error checking availability:', error);
      throw new Error('Failed to check availability: ' + error.message);
    }
  }

  // Calculate available slots from free/busy data
  calculateAvailableSlots(freeBusyData, durationMinutes, startDate, endDate) {
    const busySlots = [];
    
    // Collect all busy slots from all users
    Object.values(freeBusyData.calendars).forEach(calendar => {
      if (calendar.busy) {
        busySlots.push(...calendar.busy);
      }
    });

    // Sort busy slots by start time
    busySlots.sort((a, b) => new Date(a.start) - new Date(b.start));

    // Generate available slots
    const availableSlots = [];
    const slotDuration = durationMinutes * 60 * 1000; // Convert to milliseconds
    const workingHours = { start: 9, end: 17 }; // 9 AM to 5 PM
    const slotInterval = 30; // Check slots every 30 minutes
    
    let currentDay = new Date(startDate);
    const endDateTime = new Date(endDate);

    while (currentDay <= endDateTime) {
      const dayOfWeek = currentDay.getDay();
      
      // Skip weekends
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        // Generate slots for each day from 9 AM to 5 PM
        let slotStart = new Date(currentDay);
        slotStart.setHours(workingHours.start, 0, 0, 0); // Start at 9 AM
        
        const dayEnd = new Date(currentDay);
        dayEnd.setHours(workingHours.end, 0, 0, 0); // End at 5 PM
        
        while (slotStart.getTime() + slotDuration <= dayEnd.getTime()) {
          const slotEnd = new Date(slotStart.getTime() + slotDuration);
          
          // Check if slot is within working hours and not overlapping with busy times
          if (slotEnd.getHours() <= workingHours.end && !this.isSlotBusy(slotStart, slotEnd, busySlots)) {
            availableSlots.push({
              start: slotStart.toISOString(),
              end: slotEnd.toISOString(),
              duration: durationMinutes
            });
          }
          
          // Move to next slot (30-minute intervals)
          slotStart = new Date(slotStart.getTime() + (slotInterval * 60 * 1000));
        }
      }
      
      // Move to next day
      currentDay.setDate(currentDay.getDate() + 1);
      currentDay.setHours(0, 0, 0, 0); // Reset time to start of day
    }

    return availableSlots;
  }

  // Check if a time slot overlaps with any busy slot
  isSlotBusy(slotStart, slotEnd, busySlots) {
    return busySlots.some(busy => {
      const busyStart = new Date(busy.start);
      const busyEnd = new Date(busy.end);
      return (slotStart < busyEnd && slotEnd > busyStart);
    });
  }

  // Create meeting in organizer's calendar (sends invites to attendees)
  async createMeeting(organizerToken, attendees, startTime, endTime, title, description = '') {
    try {
      const auth = this.getAuthClient(organizerToken);
      
      const event = {
        summary: title,
        description: description,
        start: {
          dateTime: new Date(startTime).toISOString(),
          timeZone: 'UTC',
        },
        end: {
          dateTime: new Date(endTime).toISOString(),
          timeZone: 'UTC',
        },
        attendees: attendees.map(email => ({ email })),
        conferenceData: {
          createRequest: {
            requestId: `meeting-${Date.now()}`,
            conferenceSolutionKey: { type: 'hangoutsMeet' }
          }
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 24 * 60 }, // 1 day before
            { method: 'popup', minutes: 30 }, // 30 minutes before
          ],
        },
      };

      const result = await this.calendar.events.insert({
        auth,
        calendarId: 'primary',
        resource: event,
        sendUpdates: 'all',
        conferenceDataVersion: 1,
      });

      return {
        success: true,
        eventId: result.data.id,
        eventLink: result.data.htmlLink,
        meetLink: result.data.hangoutLink,
      };
    } catch (error) {
      console.error('Error creating meeting:', error);
      throw new Error('Failed to create meeting: ' + error.message);
    }
  }

  // Get user's calendar events
  async getEvents(accessToken, startDate, endDate) {
    try {
      const auth = this.getAuthClient(accessToken);
      
      const result = await this.calendar.events.list({
        auth,
        calendarId: 'primary',
        timeMin: new Date(startDate).toISOString(),
        timeMax: new Date(endDate).toISOString(),
        singleEvents: true,
        orderBy: 'startTime',
      });

      return result.data.items || [];
    } catch (error) {
      console.error('Error fetching events:', error);
      throw new Error('Failed to fetch events: ' + error.message);
    }
  }
}

module.exports = new GoogleCalendarService();
