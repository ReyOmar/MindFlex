import { useState, useCallback } from 'react';
import { saveGameResult } from '../utils/storage';

/**
 * Hook to manage a game session lifecycle.
 * Handles state transitions: idle → instructions → playing → results.
 */
export function useGameSession(gameId) {
  const [phase, setPhase] = useState('instructions'); // 'instructions' | 'playing' | 'results'
  const [result, setResult] = useState(null);

  const startGame = useCallback(() => {
    setPhase('playing');
    setResult(null);
  }, []);

  const endGame = useCallback(
    (score, levelReached) => {
      const data = saveGameResult(gameId, score, levelReached);
      const best = data.bestScores[gameId];
      const isNewBest = score >= best;

      setResult({
        score,
        levelReached,
        bestScore: best,
        isNewBest,
      });
      setPhase('results');
    },
    [gameId]
  );

  const restart = useCallback(() => {
    setPhase('instructions');
    setResult(null);
  }, []);

  return {
    phase,
    result,
    startGame,
    endGame,
    restart,
  };
}
