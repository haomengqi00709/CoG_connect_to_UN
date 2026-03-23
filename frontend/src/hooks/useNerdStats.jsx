// @author Nishitha Thatha Anil
import { useState, useEffect } from 'react';

const STORAGE_KEY = 'sdg_nerd_stats_enabled';

/**
 * useNerdStats
 *
 * Nerd Stats mode is ON when ANY of these is true:
 *  1. localStorage key 'sdg_nerd_stats_enabled' === 'true'  (profile setting)
 *  2. URL contains ?nerdstats=true                          (shareable link)
 *  3. REACT_APP_DEV_MODE=true in the build env              (local dev auto-enable)
 *
 * Returns:
 *  isNerdMode  — whether nerd stats are currently active
 *  toggle      — flip the localStorage setting (profile page toggle)
 */
const useNerdStats = () => {
  const fromEnv = import.meta.env.VITE_DEV_MODE === 'true';

  const fromURL = () => {
    try {
      return new URLSearchParams(window.location.search).get('nerdstats') === 'true';
    } catch {
      return false;
    }
  };

  const fromStorage = () => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  };

  const [storageEnabled, setStorageEnabled] = useState(fromStorage);

  // Re-check storage when other tabs change it
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setStorageEnabled(e.newValue === 'true');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggle = () => {
    const next = !storageEnabled;
    try {
      localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // storage unavailable — silently skip persistence
    }
    setStorageEnabled(next);
  };

  const isNerdMode = fromEnv || fromURL() || storageEnabled;

  return { isNerdMode, toggle, storageEnabled };
};

export default useNerdStats;
