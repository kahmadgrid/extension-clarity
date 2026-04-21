import React, { useState } from 'react';
import { useStorage } from '../hooks/useStorage';

const PRIORITY_COLORS = {
  low: 'bg-teal-bg text-teal ring-1 ring-teal/20',
  medium: 'bg-gold-bg text-gold ring-1 ring-gold/20',
  high: 'bg-coral-bg text-coral ring-1 ring-coral/20',
};

export default function Tasks() {
  const [tasks, setTasks, loaded] = useStorage('clarity_tasks', []);
  const [input, setInput] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState('medium');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const addTask = () => {
    const text = input.trim();
    if (!text) return;
    const due = dueDate
      ? new Date(`${dueDate}T${dueTime || '09:00'}`).toISOString()
      : null;
    setTasks((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        text,
        done: false,
        priority,
        due,
        createdAt: new Date().toISOString(),
      },
    ]);
    setInput('');
    setDueDate('');
    setDueTime('');
    setPriority('medium');
  };

  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = (id) => {
    if (!editText.trim()) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text: editText.trim() } : t))
    );
    setEditingId(null);
    setEditText('');
  };

  const pending = tasks.filter((t) => !t.done);
  const completed = tasks.filter((t) => t.done);

  if (!loaded) return null;

  return (
    <div className="bg-surface rounded-2xl shadow-soft p-5 flex flex-col h-full border border-border/50">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-6 rounded-full bg-coral" />
          <h2 className="text-base font-semibold text-text-primary">Tasks</h2>
        </div>
        <span className="text-xs font-medium text-coral bg-coral-bg px-2.5 py-1 rounded-full ring-1 ring-coral/20">
          {pending.length} pending
        </span>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
            placeholder="Add a new task..."
            className="flex-1 bg-surface-raised border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-coral/30 focus:border-coral/40 transition-all"
          />
          <button
            onClick={addTask}
            className="bg-coral hover:bg-coral-muted text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 hover:shadow-glow-coral active:scale-95"
          >
            Add
          </button>
        </div>
        <div className="flex gap-2">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="bg-surface-raised border border-border rounded-lg px-3 py-1.5 text-xs text-text-secondary focus:outline-none focus:ring-2 focus:ring-coral/30 transition-all"
          />
          <input
            type="time"
            value={dueTime}
            onChange={(e) => setDueTime(e.target.value)}
            className="bg-surface-raised border border-border rounded-lg px-3 py-1.5 text-xs text-text-secondary focus:outline-none focus:ring-2 focus:ring-coral/30 transition-all"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="bg-surface-raised border border-border rounded-lg px-3 py-1.5 text-xs text-text-secondary focus:outline-none focus:ring-2 focus:ring-coral/30 transition-all"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin space-y-1.5">
        {pending.length === 0 && completed.length === 0 && (
          <div className="text-center py-10">
            <div className="w-12 h-12 rounded-2xl bg-surface-raised border border-border flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <p className="text-text-secondary text-sm">No tasks yet</p>
            <p className="text-text-muted text-xs mt-0.5">Add one above to get started</p>
          </div>
        )}

        {pending.map((task, i) => (
          <TaskItem
            key={task.id}
            task={task}
            index={i}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onStartEdit={startEdit}
            editingId={editingId}
            editText={editText}
            setEditText={setEditText}
            onSaveEdit={saveEdit}
          />
        ))}

        {completed.length > 0 && (
          <div className="pt-3 mt-3 border-t border-border/60">
            <p className="text-xs text-teal font-semibold mb-2 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-teal" />
              Completed ({completed.length})
            </p>
            {completed.map((task, i) => (
              <TaskItem
                key={task.id}
                task={task}
                index={i}
                onToggle={toggleTask}
                onDelete={deleteTask}
                onStartEdit={startEdit}
                editingId={editingId}
                editText={editText}
                setEditText={setEditText}
                onSaveEdit={saveEdit}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TaskItem({
  task,
  index,
  onToggle,
  onDelete,
  onStartEdit,
  editingId,
  editText,
  setEditText,
  onSaveEdit,
}) {
  const isEditing = editingId === task.id;

  const dueLabel = task.due
    ? new Date(task.due).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : null;

  return (
    <div
      className="group flex items-start gap-3 p-3 rounded-xl hover:bg-surface-raised/60 transition-all duration-200 hover:scale-[1.01] animate-fade-in-up"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <button
        onClick={() => onToggle(task.id)}
        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-300 ${
          task.done
            ? 'bg-teal border-teal'
            : 'border-border-light hover:border-coral'
        }`}
      >
        {task.done && (
          <svg className="w-3 h-3 text-base" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSaveEdit(task.id)}
            onBlur={() => onSaveEdit(task.id)}
            autoFocus
            className="w-full bg-surface-raised border border-coral/30 rounded-lg px-2 py-1 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-coral/30"
          />
        ) : (
          <p
            className={`text-sm leading-relaxed transition-all duration-300 ${
              task.done
                ? 'line-through-animated text-text-muted'
                : 'text-text-primary'
            }`}
          >
            {task.text}
          </p>
        )}
        <div className="flex items-center gap-2 mt-1">
          {task.priority && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${PRIORITY_COLORS[task.priority]}`}>
              {task.priority}
            </span>
          )}
          {dueLabel && (
            <span className="text-[10px] text-text-muted flex items-center gap-1">
              <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {dueLabel}
            </span>
          )}
        </div>
      </div>

      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        {!task.done && (
          <button
            onClick={() => onStartEdit(task)}
            className="p-1.5 rounded-lg hover:bg-surface-overlay text-text-muted hover:text-blue transition-colors"
            title="Edit"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
        )}
        <button
          onClick={() => onDelete(task.id)}
          className="p-1.5 rounded-lg hover:bg-coral-bg text-text-muted hover:text-coral transition-colors"
          title="Delete"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
