const express = require('express');
const router = express.Router();
const peopleService = require('../services/googlePeople');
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

// GET /api/contacts - Get user's Google contacts
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { pageSize = 50, pageToken } = req.query;

    const result = await peopleService.getContacts(
      req.user.accessToken,
      parseInt(pageSize)
    );

    res.json({
      success: true,
      contacts: result.contacts,
      totalItems: result.totalItems,
      nextPageToken: result.nextPageToken,
      pageSize: parseInt(pageSize)
    });

  } catch (error) {
    console.error('Contacts fetch error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch contacts',
      message: error.message 
    });
  }
});

// GET /api/contacts/search - Search contacts by name or email
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const contacts = await peopleService.searchContacts(
      req.user.accessToken,
      q.trim()
    );

    res.json({
      success: true,
      contacts,
      query: q
    });

  } catch (error) {
    console.error('Contact search error:', error);
    res.status(500).json({ 
      error: 'Failed to search contacts',
      message: error.message 
    });
  }
});

// GET /api/contacts/email/:email - Get contact by email
router.get('/email/:email', authenticateToken, async (req, res) => {
  try {
    const { email } = req.params;

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email is required' });
    }

    const contact = await peopleService.getContactByEmail(
      req.user.accessToken,
      email
    );

    res.json({
      success: true,
      contact
    });

  } catch (error) {
    console.error('Contact lookup error:', error);
    res.status(500).json({ 
      error: 'Failed to lookup contact',
      message: error.message 
    });
  }
});

module.exports = router;
