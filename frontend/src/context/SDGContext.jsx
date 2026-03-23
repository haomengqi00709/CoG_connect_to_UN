// @author Nishitha Thatha Anil
import React, { createContext, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sdgAPI } from '../services/api';

/**
 * SDGContext
 * Fetches the 17 SDGs exactly once at app startup and provides them
 * to any component — eliminates duplicate sdgAPI.getAll() calls.
 *
 * Backed by React Query: automatic caching, stale-while-revalidate,
 * and background refresh — no manual useState/useEffect required.
 */
const SDGContext = createContext(null);

export const SDGProvider = ({ children }) => {
  const { data, isLoading } = useQuery({
    queryKey: ['sdgs'],
    queryFn: () => sdgAPI.getAll().then((res) => res.data ?? []),
    staleTime: Infinity, // SDG list never changes — cache forever in-session
  });

  return (
    <SDGContext.Provider value={{ sdgs: data ?? [], loadingSDGs: isLoading }}>
      {children}
    </SDGContext.Provider>
  );
};

export const useSDGs = () => {
  const ctx = useContext(SDGContext);
  if (!ctx) throw new Error('useSDGs must be used within SDGProvider');
  return ctx;
};

export default SDGContext;
