const express = require('express');
const router = express.Router();
const calendarService = require('../services/googleCalendar');
const jwt = require('jsonwebtoken');

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// POST /api/calendar/availability - Check availability for multiple users
router.post('/availability', authenticateToken, async (req, res) => {
  try {
    const { userEmails, startDate, endDate, duration } = req.body;

    // Validate input
    if (!userEmails || !Array.isArray(userEmails) || userEmails.length === 0) {
      return res.status(400).json({ error: 'User emails array is required' });
    }

    if (!startDate || !endDate || !duration) {
      return res.status(400).json({ error: 'Start date, end date, and duration are required' });
    }

    if (duration <= 0 || duration > 480) { // Max 8 hours
      return res.status(400).json({ error: 'Duration must be between 1 and 480 minutes' });
    }

    // Add access token to user emails for API calls
    const usersWithTokens = userEmails.map(email => ({
      email,
      accessToken: req.user.accessToken
    }));

    const availableSlots = await calendarService.checkAvailability(
      usersWithTokens,
      startDate,
      endDate,
      duration
    );

    res.json({
      success: true,
      availableSlots,
      searchedUsers: userEmails,
      dateRange: { startDate, endDate },
      duration
    });

  } catch (error) {
    console.error('Availability check error:', error);
    res.status(500).json({ 
      error: 'Failed to check availability',
      message: error.message 
    });
  }
});

// POST /api/calendar/book - Create meeting for all attendees
router.post('/book', authenticateToken, async (req, res) => {
  try {
    const { attendees, startTime, endTime, title, description } = req.body;

    // Validate input
    if (!attendees || !Array.isArray(attendees) || attendees.length === 0) {
      return res.status(400).json({ error: 'Attendees array is required' });
    }

    if (!startTime || !endTime || !title) {
      return res.status(400).json({ error: 'Start time, end time, and title are required' });
    }

    if (new Date(startTime) >= new Date(endTime)) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    const result = await calendarService.createMeeting(
      req.user.accessToken,
      attendees,
      startTime,
      endTime,
      title,
      description || ''
    );

    res.json({
      success: true,
      meeting: {
        id: result.eventId,
        link: result.eventLink,
        meetLink: result.meetLink,
        attendees,
        startTime,
        endTime,
        title
      }
    });

  } catch (error) {
    console.error('Meeting creation error:', error);
    res.status(500).json({ 
      error: 'Failed to create meeting',
      message: error.message 
    });
  }
});

// GET /api/calendar/events - Get user's calendar events
router.get('/events', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    const events = await calendarService.getEvents(
      req.user.accessToken,
      startDate,
      endDate
    );

    res.json({
      success: true,
      events,
      dateRange: { startDate, endDate }
    });

  } catch (error) {
    console.error('Events fetch error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch events',
      message: error.message 
    });
  }
});

// POST /api/calendar/auth - Exchange Google token for JWT
router.post('/auth', async (req, res) => {
  try {
    const { googleToken } = req.body;

    if (!googleToken) {
      return res.status(400).json({ error: 'Google token is required' });
    }

    // Create JWT token for session management
    const jwtToken = jwt.sign(
      { 
        accessToken: googleToken,
        createdAt: new Date().toISOString()
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      success: true,
      token: jwtToken,
      expiresIn: '1h'
    });

  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ 
      error: 'Authentication failed',
      message: error.message 
    });
  }
});

module.exports = router;
