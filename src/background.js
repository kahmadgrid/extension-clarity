const ALARM_NAME = 'clarity-reminder-check';
const CHECK_INTERVAL_MINUTES = 1;
const REMINDER_LEAD_MS = 10 * 60 * 1000; // 10 minutes

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(ALARM_NAME, { periodInMinutes: CHECK_INTERVAL_MINUTES });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_NAME) {
    checkUpcoming();
  }
});

async function checkUpcoming() {
  const now = Date.now();
  const notifiedKey = 'clarity_notified';

  chrome.storage.local.get(['clarity_tasks', notifiedKey], (result) => {
    const tasks = result.clarity_tasks || [];
    const notified = new Set(result[notifiedKey] || []);

    tasks.forEach((task) => {
      if (task.done || !task.due) return;
      const dueMs = new Date(task.due).getTime();
      const diff = dueMs - now;

      if (diff > 0 && diff <= REMINDER_LEAD_MS && !notified.has(task.id)) {
        const mins = Math.round(diff / 60000);
        chrome.notifications.create(`task-${task.id}`, {
          type: 'basic',
          iconUrl: 'icon128.png',
          title: 'Clarity Tab — Upcoming Task',
          message: `"${task.text}" is due in ${mins} minute${mins !== 1 ? 's' : ''}`,
          priority: task.priority === 'high' ? 2 : 1,
        });
        notified.add(task.id);
      }
    });

    // Clean up old notification IDs (keep only last 200)
    const arr = [...notified].slice(-200);
    chrome.storage.local.set({ [notifiedKey]: arr });
  });
}
