import { useState, useEffect, useCallback } from 'react';

const storage = typeof chrome !== 'undefined' && chrome.storage
  ? chrome.storage.local
  : {
      get: (keys, cb) => {
        const result = {};
        (Array.isArray(keys) ? keys : [keys]).forEach(k => {
          const val = localStorage.getItem(k);
          if (val) result[k] = JSON.parse(val);
        });
        cb(result);
      },
      set: (obj, cb) => {
        Object.entries(obj).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v)));
        if (cb) cb();
      },
    };

export function useStorage(key, defaultValue) {
  const [value, setValue] = useState(defaultValue);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    storage.get([key], (result) => {
      if (result[key] !== undefined) setValue(result[key]);
      setLoaded(true);
    });
  }, [key]);

  const persist = useCallback((newValue) => {
    const resolved = typeof newValue === 'function' ? newValue(value) : newValue;
    setValue(resolved);
    storage.set({ [key]: resolved });
  }, [key, value]);

  return [value, persist, loaded];
}
