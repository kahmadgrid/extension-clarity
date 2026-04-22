import React, { useState, useEffect } from 'react';
import { useContacts } from '../hooks/useContacts';

export default function ContactSelector({ selectedContacts, onContactsChange, maxContacts = 10 }) {
  const { loading, error, searchResults, searchContacts, clearSearch } = useContacts();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim().length >= 2) {
        handleSearch();
      } else {
        clearSearch();
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = async () => {
    try {
      setIsSearching(true);
      await searchContacts(searchQuery);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const addContact = (contact) => {
    if (selectedContacts.length >= maxContacts) {
      return;
    }

    const exists = selectedContacts.some(c => c.email === contact.email);
    if (!exists) {
      onContactsChange([...selectedContacts, contact]);
      setSearchQuery('');
      clearSearch();
      setShowDropdown(false);
    }
  };

  const removeContact = (email) => {
    onContactsChange(selectedContacts.filter(c => c.email !== email));
  };

  const handleEmailInput = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    setShowDropdown(true);

    // If it looks like an email and no search results, allow manual entry
    if (value.includes('@') && value.includes('.') && searchResults.length === 0) {
      const emailParts = value.split('@');
      if (emailParts.length === 2 && emailParts[1].includes('.')) {
        // Valid email format, allow manual entry
        return;
      }
    }
  };

  const addManualEmail = () => {
    if (searchQuery.includes('@') && searchQuery.includes('.')) {
      const contact = {
        id: searchQuery,
        name: searchQuery.split('@')[0],
        email: searchQuery,
        photo: null,
      };
      addContact(contact);
    }
  };

  const filteredResults = searchResults.filter(
    result => !selectedContacts.some(selected => selected.email === result.email)
  );

  return (
    <div className="space-y-3">
      {/* Selected Contacts */}
      {selectedContacts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedContacts.map(contact => (
            <div
              key={contact.email}
              className="flex items-center gap-2 bg-teal-bg text-teal px-3 py-1.5 rounded-full text-sm ring-1 ring-teal/20"
            >
              {contact.photo ? (
                <img
                  src={contact.photo}
                  alt={contact.name}
                  className="w-4 h-4 rounded-full"
                />
              ) : (
                <div className="w-4 h-4 rounded-full bg-teal/30 flex items-center justify-center">
                  <span className="text-xs font-medium">
                    {contact.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <span className="font-medium">{contact.name}</span>
              <span className="text-teal/70 text-xs">{contact.email}</span>
              <button
                onClick={() => removeContact(contact.email)}
                className="ml-1 hover:text-teal/90 transition-colors"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={handleEmailInput}
          onFocus={() => setShowDropdown(true)}
          placeholder={
            selectedContacts.length >= maxContacts
              ? `Maximum ${maxContacts} contacts reached`
              : "Add attendees by name or email..."
          }
          disabled={selectedContacts.length >= maxContacts}
          className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal/20 focus:border-teal bg-surface"
        />
        
        {loading && (
          <div className="absolute right-3 top-2.5">
            <div className="w-4 h-4 border-2 border-teal/30 border-t-teal rounded-full animate-spin"></div>
          </div>
        )}

        {/* Dropdown Results */}
        {showDropdown && searchQuery && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-surface border border-border rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
            {filteredResults.length > 0 ? (
              filteredResults.map(contact => (
                <button
                  key={contact.email}
                  onClick={() => addContact(contact)}
                  className="w-full px-4 py-3 text-left hover:bg-teal-bg/50 transition-colors flex items-center gap-3 border-b border-border/50 last:border-b-0"
                >
                  {contact.photo ? (
                    <img
                      src={contact.photo}
                      alt={contact.name}
                      className="w-8 h-8 rounded-full"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-teal/30 flex items-center justify-center">
                      <span className="text-sm font-medium text-teal">
                        {contact.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-text-primary truncate">
                      {contact.name}
                    </div>
                    <div className="text-sm text-text-muted truncate">
                      {contact.email}
                    </div>
                  </div>
                  {contact.organization && (
                    <div className="text-xs text-text-muted">
                      {contact.organization}
                    </div>
                  )}
                </button>
              ))
            ) : searchQuery.includes('@') && searchQuery.includes('.') ? (
              <button
                onClick={addManualEmail}
                className="w-full px-4 py-3 text-left hover:bg-teal-bg/50 transition-colors border-b border-border/50"
              >
                <div className="text-text-primary">
                  Add "{searchQuery}" as attendee
                </div>
                <div className="text-sm text-text-muted">
                  Manual email entry
                </div>
              </button>
            ) : (
              <div className="px-4 py-3 text-text-muted text-center">
                {loading ? 'Searching...' : 'No contacts found'}
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="text-red text-sm bg-red-bg/10 px-3 py-2 rounded-lg border border-red/20">
          {error}
        </div>
      )}

      <div className="text-xs text-text-muted">
        {selectedContacts.length} of {maxContacts} attendees selected
      </div>
    </div>
  );
}
