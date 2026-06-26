import { useState, useCallback } from 'react';

/**
 * Shared adaptive difficulty hook.
 * Manages level progression based on player performance.
 *
 * @param {number} initialLevel - Starting difficulty level (default 1)
 * @param {number} maxLevel - Maximum level cap (default 20)
 */
export function useAdaptiveDifficulty(initialLevel = 1, maxLevel = 20) {
  const [level, setLevel] = useState(initialLevel);
  const [consecutiveSuccesses, setConsecutiveSuccesses] = useState(0);
  const [consecutiveFailures, setConsecutiveFailures] = useState(0);

  const onSuccess = useCallback(() => {
    setConsecutiveSuccesses((s) => s + 1);
    setConsecutiveFailures(0);
    setLevel((l) => Math.min(maxLevel, l + 1));
  }, [maxLevel]);

  const onFailure = useCallback(() => {
    setConsecutiveFailures((f) => f + 1);
    setConsecutiveSuccesses(0);
    setLevel((l) => Math.max(1, l - 1));
  }, []);

  const onMaintain = useCallback(() => {
    // Don't change level, just reset streaks
    setConsecutiveSuccesses(0);
    setConsecutiveFailures(0);
  }, []);

  const reset = useCallback(() => {
    setLevel(initialLevel);
    setConsecutiveSuccesses(0);
    setConsecutiveFailures(0);
  }, [initialLevel]);

  /**
   * Interpolate a parameter value based on current level.
   * @param {number[]} values - Array of values at levels 1, 2, ... n
   * @returns {number} The value corresponding to the current level (clamped)
   */
  const getParam = useCallback(
    (values) => {
      const idx = Math.min(level - 1, values.length - 1);
      return values[Math.max(0, idx)];
    },
    [level]
  );

  return {
    level,
    consecutiveSuccesses,
    consecutiveFailures,
    onSuccess,
    onFailure,
    onMaintain,
    getParam,
    reset,
  };
}
