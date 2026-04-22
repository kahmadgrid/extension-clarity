# Clarity Tab Backend - Team Calendar Booking

Backend server for the Team Calendar Booking feature in Clarity Tab Chrome Extension.

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Environment Configuration
```bash
cp .env.example .env
```

Edit `.env` with your Google OAuth credentials:
```
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/callback
PORT=3001
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here
FRONTEND_URL=chrome-extension://your_extension_id
```

### 3. Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google Calendar API and Google People API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/auth/callback`
6. Add authorized JavaScript origins: `chrome-extension://EXTENSION_ID`

### 4. Start the Server
```bash
# Development
npm run dev

# Production
npm start
```

The server will run on `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/calendar/auth` - Exchange Google token for JWT

### Calendar
- `POST /api/calendar/availability` - Check multi-user availability
- `POST /api/calendar/book` - Create meeting for attendees
- `GET /api/calendar/events` - Get user's calendar events

### Contacts
- `GET /api/contacts` - Get user's Google contacts
- `GET /api/contacts/search` - Search contacts by name/email
- `GET /api/contacts/email/:email` - Get contact by email

## Testing

### Health Check
```bash
curl http://localhost:3001/health
```

### Test Authentication
```bash
curl -X POST http://localhost:3001/api/calendar/auth \
  -H "Content-Type: application/json" \
  -d '{"googleToken": "your_google_token"}'
```

## Frontend Integration

The Chrome extension should be configured with:
- Backend URL: `http://localhost:3001`
- Environment variable: `REACT_APP_BACKEND_URL=http://localhost:3001`

## Security Notes

- JWT tokens expire after 1 hour
- Rate limiting should be implemented for production
- All API calls require valid authentication
- CORS is configured for Chrome extension origins

## Troubleshooting

### Common Issues
1. **CORS Errors**: Ensure `FRONTEND_URL` in `.env` matches your extension ID
2. **Auth Failures**: Check Google OAuth configuration and redirect URIs
3. **API Limits**: Monitor Google API usage quotas
4. **Token Expiry**: Implement token refresh mechanism for long sessions

### Debug Mode
Set `NODE_ENV=development` for detailed error logging.
