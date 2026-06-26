import { useState, useCallback, useMemo } from 'react';
import { getData } from '../utils/storage';

/**
 * Hook to read/write MindFlex data from localStorage reactively.
 */
export function useLocalStorage() {
  const [data, setDataState] = useState(() => getData());

  const refresh = useCallback(() => {
    setDataState(getData());
  }, []);

  const profile = useMemo(() => data.profile, [data]);
  const bestScores = useMemo(() => data.bestScores, [data]);
  const gameHistory = useMemo(() => data.gameHistory, [data]);

  return {
    data,
    profile,
    bestScores,
    gameHistory,
    refresh,
  };
}
