# Clarity Tab — Chrome Extension New Tab Dashboard

A bright, elegant, and distraction-free productivity dashboard that replaces your Chrome new tab page.

## Features

- **Task Management** — Create, edit, complete, and delete tasks with priority levels and due dates. Persisted via `chrome.storage.local`.
- **Google Calendar Integration** — Fetches today + next 5 days of events from your primary Google Calendar.
- **Unified Timeline** — Merges tasks and calendar events into a single chronologically sorted view.
- **Smart Reminders** — Background service worker sends Chrome notifications 10 minutes before due tasks.
- **Beautiful UI** — Soft pastel palette, smooth animations, card-based layout with Tailwind CSS.

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install & Build

```bash
npm install
npm run build
```

### Load in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the `dist/` folder

### Development

```bash
npm run dev
```

This starts webpack in watch mode — changes rebuild automatically.

### Google Calendar Setup

1. Create a project in [Google Cloud Console](https://console.cloud.google.com/)
2. Enable the **Google Calendar API**
3. Create an **OAuth 2.0 Client ID** (type: Chrome Extension)
4. Copy the Client ID into `manifest.json` → `oauth2.client_id`
5. Rebuild and reload the extension

## Tech Stack

- React 18
- Tailwind CSS 3
- Webpack 5
- Chrome Extension Manifest V3

## Project Structure

```
src/
├── index.js              # React entry point
├── index.css             # Tailwind imports + custom styles
├── App.jsx               # Main dashboard layout
├── background.js         # Service worker for reminders
├── hooks/
│   ├── useStorage.js     # chrome.storage.local hook
│   └── useCalendar.js    # Google Calendar API hook
└── components/
    ├── Header.jsx        # Greeting, date, live clock
    ├── Tasks.jsx         # Task CRUD with priorities
    ├── CalendarEvents.jsx # Calendar event display
    └── Timeline.jsx      # Merged chronological view
```
