const { google } = require('googleapis');

class GooglePeopleService {
  constructor() {
    this.people = google.people({ version: 'v1' });
  }

  // Get OAuth2 client with user's access token
  getAuthClient(accessToken) {
    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: accessToken });
    return oauth2Client;
  }

  // Fetch user's Google contacts
  async getContacts(accessToken, pageSize = 50) {
    try {
      const auth = this.getAuthClient(accessToken);
      
      const result = await this.people.people.connections.list({
        auth,
        resourceName: 'people/me',
        personFields: 'names,emailAddresses,photos,organizations',
        pageSize: pageSize,
      });

      const connections = result.data.connections || [];
      
      // Transform contacts to usable format
      const contacts = connections
        .filter(person => person.emailAddresses && person.emailAddresses.length > 0)
        .map(person => ({
          id: person.resourceName,
          name: person.names?.[0]?.displayName || 'Unknown',
          email: person.emailAddresses[0].value,
          photo: person.photos?.[0]?.url || null,
          organization: person.organizations?.[0]?.name || null,
        }));

      return {
        contacts,
        totalItems: result.data.totalItems || contacts.length,
        nextPageToken: result.data.nextPageToken,
      };
    } catch (error) {
      console.error('Error fetching contacts:', error);
      throw new Error('Failed to fetch contacts: ' + error.message);
    }
  }

  // Search contacts by name or email
  async searchContacts(accessToken, query) {
    try {
      const auth = this.getAuthClient(accessToken);
      
      const result = await this.people.people.searchContacts({
        auth,
        query: query,
        readMask: 'names,emailAddresses,photos,organizations',
        pageSize: 20,
      });

      const results = result.data.results || [];
      
      const contacts = results.map(result => ({
        id: result.person.resourceName,
        name: result.person.names?.[0]?.displayName || 'Unknown',
        email: result.person.emailAddresses?.[0]?.value || '',
        photo: result.person.photos?.[0]?.url || null,
        organization: result.person.organizations?.[0]?.name || null,
      }));

      return contacts;
    } catch (error) {
      console.error('Error searching contacts:', error);
      throw new Error('Failed to search contacts: ' + error.message);
    }
  }

  // Get contact by email
  async getContactByEmail(accessToken, email) {
    try {
      const auth = this.getAuthClient(accessToken);
      
      const result = await this.people.people.searchOtherContacts({
        auth,
        query: email,
        readMask: 'names,emailAddresses,photos',
        pageSize: 1,
      });

      if (result.data.results && result.data.results.length > 0) {
        const person = result.data.results[0].person;
        return {
          id: person.resourceName,
          name: person.names?.[0]?.displayName || email.split('@')[0],
          email: person.emailAddresses?.[0]?.value || email,
          photo: person.photos?.[0]?.url || null,
        };
      }

      // If not found in other contacts, return basic info
      return {
        id: email,
        name: email.split('@')[0],
        email: email,
        photo: null,
      };
    } catch (error) {
      console.error('Error getting contact by email:', error);
      // Return basic email info as fallback
      return {
        id: email,
        name: email.split('@')[0],
        email: email,
        photo: null,
      };
    }
  }
}

module.exports = new GooglePeopleService();
