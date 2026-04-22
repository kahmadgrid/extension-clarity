# Team Calendar Booking Feature - Setup Guide

## Overview
The Team Calendar Booking feature has been successfully integrated into your Clarity Tab Chrome extension. This feature allows users to:
- Select multiple attendees from Google Contacts
- Find common available time slots
- Book meetings in all attendees' calendars
- Use Google Meet integration

## Architecture
- **Frontend**: React components integrated into existing Chrome extension
- **Backend**: Node.js/Express server with Google Calendar & People APIs
- **Authentication**: Chrome OAuth flow with JWT token management

## Setup Instructions

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your Google OAuth credentials
npm start
```

### 2. Google OAuth Configuration
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable APIs:
   - Google Calendar API
   - Google People API
3. Create OAuth 2.0 Client ID
4. Add redirect URI: `http://localhost:3000/auth/callback`
5. Update `.env` with your credentials

### 3. Chrome Extension Setup
The extension is already configured with:
- Updated manifest permissions (calendar write, contacts read)
- Tab-based UI in CalendarEvents component
- Backend API integration

### 4. Testing the Feature

#### Start Backend Server
```bash
cd backend
npm start
# Server runs on http://localhost:3001
```

#### Load Chrome Extension
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" and select the `dist` folder
4. Open a new tab to see Clarity Tab

#### Test Booking Flow
1. Click "Calendar" tab in the extension
2. Switch to "Book Meeting" tab
3. Click "Connect Google Calendar" (first time only)
4. Add attendees using the contact selector
5. Select date range and meeting duration
6. Click "Find Available Slots"
7. Select a time slot and book the meeting

## File Structure

### New Backend Files
```
backend/
├── package.json              # Dependencies and scripts
├── server.js                 # Express server setup
├── .env.example             # Environment template
├── .env                     # Environment variables
├── README.md                # Backend documentation
└── routes/
    ├── calendar.js           # Calendar API endpoints
    └── contacts.js          # Contacts API endpoints
└── services/
    ├── googleCalendar.js     # Google Calendar API service
    └── googlePeople.js      # Google People API service
```

### Updated Frontend Files
```
src/
├── components/
│   ├── CalendarEvents.jsx    # Updated with tab navigation
│   ├── Booking.jsx           # New booking component
│   └── ContactSelector.jsx   # Contact selection component
├── hooks/
│   ├── useCalendar.js        # Updated with token exposure
│   ├── useCalendarBooking.js # New booking hook
│   └── useContacts.js       # New contacts hook
└── manifest.json            # Updated permissions
```

## Features Implemented

### ✅ Core Features
- [x] Multi-user availability checking
- [x] Google Contacts integration
- [x] Date range selection
- [x] Meeting duration options
- [x] Time slot display and selection
- [x] Calendar event creation
- [x] Google Meet integration
- [x] Email invitations to attendees

### ✅ UI/UX Features
- [x] Tab-based navigation
- [x] Step-by-step booking flow
- [x] Loading states and error handling
- [x] Contact search with avatars
- [x] Responsive design
- [x] Consistent styling with existing theme

### ✅ Technical Features
- [x] JWT authentication
- [x] API rate limiting consideration
- [x] Error boundary handling
- [x] CORS configuration
- [x] Environment variable management

## API Endpoints

### Authentication
- `POST /api/calendar/auth` - Exchange Google token for JWT

### Calendar Operations
- `POST /api/calendar/availability` - Check multi-user availability
- `POST /api/calendar/book` - Create meeting
- `GET /api/calendar/events` - Get user's events

### Contact Operations
- `GET /api/contacts` - Get all contacts
- `GET /api/contacts/search` - Search contacts
- `GET /api/contacts/email/:email` - Get contact by email

## Security Considerations
- JWT tokens expire after 1 hour
- All API calls require authentication
- CORS configured for Chrome extension
- Environment variables for sensitive data
- Input validation and sanitization

## Troubleshooting

### Common Issues
1. **Backend not starting**: Check if port 3001 is available
2. **Auth failures**: Verify Google OAuth configuration
3. **CORS errors**: Ensure extension ID is in allowed origins
4. **No contacts found**: Check Google People API permissions
5. **Booking fails**: Verify calendar write permissions

### Debug Steps
1. Check backend logs: `cd backend && npm start`
2. Verify environment variables in `.env`
3. Test API endpoints with curl
4. Check Chrome extension console for errors
5. Verify Google Cloud Console API settings

## Next Steps

### Potential Enhancements
- Recurring meetings support
- Time zone detection
- Meeting room booking
- Calendar integration with other providers
- Advanced availability preferences
- Meeting analytics and insights

### Production Deployment
- Deploy backend to cloud service (Vercel, AWS, etc.)
- Configure production OAuth settings
- Set up monitoring and logging
- Implement rate limiting
- Add database for meeting history

## Support

For issues or questions:
1. Check the backend logs
2. Verify Google Cloud Console settings
3. Review Chrome extension permissions
4. Test API endpoints individually

The feature is now ready for testing and use! 🎉
