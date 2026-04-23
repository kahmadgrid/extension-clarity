import React, { useState } from 'react';
import { useStorage } from '../hooks/useStorage';

export default function Shortcuts() {
  const [shortcuts, setShortcuts] = useStorage('clarity_shortcuts', [
    { name: 'Gmail', url: 'https://mail.google.com', icon: 'mail' },
    { name: 'Calendar', url: 'https://calendar.google.com', icon: 'calendar' },
    { name: 'Drive', url: 'https://drive.google.com', icon: 'folder' },
  ]);
  
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', url: '', icon: 'link' });

  const icons = ['link', 'mail', 'calendar', 'folder', 'document', 'image', 'video', 'music', 'code', 'cloud'];

  const handleAdd = () => {
    if (formData.name && formData.url) {
      const newShortcut = {
        ...formData,
        id: Date.now().toString(),
        url: formData.url.startsWith('http') ? formData.url : `https://${formData.url}`
      };
      setShortcuts([...shortcuts, newShortcut]);
      setFormData({ name: '', url: '', icon: 'link' });
      setIsAdding(false);
    }
  };

  const handleEdit = (id) => {
    const shortcut = shortcuts.find(s => s.id === id);
    if (shortcut) {
      setFormData({ name: shortcut.name, url: shortcut.url, icon: shortcut.icon });
      setEditingId(id);
    }
  };

  const handleUpdate = () => {
    if (formData.name && formData.url && editingId) {
      setShortcuts(shortcuts.map(s => 
        s.id === editingId 
          ? { ...s, name: formData.name, url: formData.url.startsWith('http') ? formData.url : `https://${formData.url}`, icon: formData.icon }
          : s
      ));
      setFormData({ name: '', url: '', icon: 'link' });
      setEditingId(null);
    }
  };

  const handleDelete = (id) => {
    setShortcuts(shortcuts.filter(s => s.id !== id));
  };

  const getIconDisplay = (iconName) => {
    const iconMap = {
      link: 'link',
      mail: 'mail',
      calendar: 'calendar',
      folder: 'folder',
      document: 'file-text',
      image: 'image',
      video: 'video',
      music: 'music',
      code: 'code',
      cloud: 'cloud'
    };
    return iconMap[iconName] || 'link';
  };

  return (
    <div className="animate-fade-in-up">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-text-primary">Shortcuts</h3>
        <button
          onClick={() => setIsAdding(true)}
          className="p-2 rounded-lg bg-blue-bg hover:bg-blue/10 text-blue transition-colors"
          title="Add shortcut"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        {shortcuts.map((shortcut) => (
          <div key={shortcut.id} className="group relative">
            <a
              href={shortcut.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center p-3 rounded-lg bg-surface hover:bg-surface-hover transition-all duration-200 hover:scale-105 min-w-[80px]"
            >
              <div className="w-8 h-8 mb-2 text-blue flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d={getIconPath(getIconDisplay(shortcut.icon))} />
                </svg>
              </div>
              <span className="text-xs text-text-primary text-center truncate w-full max-w-[60px]">{shortcut.name}</span>
            </a>
            <div className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <button
                onClick={() => handleEdit(shortcut.id)}
                className="p-1 rounded bg-blue-bg text-blue hover:bg-blue/20"
                title="Edit"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={() => handleDelete(shortcut.id)}
                className="p-1 rounded bg-coral-bg text-coral hover:bg-coral/20"
                title="Delete"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {(isAdding || editingId) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-base rounded-2xl p-6 w-96 max-w-full mx-4">
            <h3 className="text-lg font-semibold text-text-primary mb-4">
              {editingId ? 'Edit Shortcut' : 'Add Shortcut'}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-text-muted mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-surface rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-blue/20"
                  placeholder="e.g., Gmail"
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-sm text-text-muted mb-1">URL</label>
                <input
                  type="text"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="w-full px-3 py-2 bg-surface rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-blue/20"
                  placeholder="e.g., mail.google.com"
                />
              </div>
              
              <div>
                <label className="block text-sm text-text-muted mb-2">Icon</label>
                <div className="grid grid-cols-5 gap-2">
                  {icons.map((icon) => (
                    <button
                      key={icon}
                      onClick={() => setFormData({ ...formData, icon })}
                      className={`p-2 rounded-lg transition-colors ${
                        formData.icon === icon 
                          ? 'bg-blue-bg text-blue' 
                          : 'bg-surface hover:bg-surface-hover text-text-muted'
                      }`}
                    >
                      <svg className="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                          d={getIconPath(getIconDisplay(icon))} />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={editingId ? handleUpdate : handleAdd}
                className="flex-1 px-4 py-2 bg-blue text-white rounded-lg hover:bg-blue/90 transition-colors"
              >
                {editingId ? 'Update' : 'Add'}
              </button>
              <button
                onClick={() => {
                  setIsAdding(false);
                  setEditingId(null);
                  setFormData({ name: '', url: '', icon: 'link' });
                }}
                className="flex-1 px-4 py-2 bg-surface text-text-primary rounded-lg hover:bg-surface-hover transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getIconPath(iconName) {
  const paths = {
    link: "M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1",
    mail: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
    calendar: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
    folder: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z",
    'file-text': "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    image: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
    video: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
    music: "M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3",
    code: "M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4",
    cloud: "M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z"
  };
  return paths[iconName] || paths.link;
}
