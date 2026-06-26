import { useState, useCallback, useEffect, useRef } from 'react';

const TILE_COLORS = ['red', 'blue', 'green', 'yellow'];
const SPEED_TABLE = [800, 750, 700, 650, 600, 550, 500, 480, 460, 440, 420, 400, 380, 360, 340, 320, 300, 280, 260, 250];

/**
 * Custom hook for Memory Sequence (Simon) game logic.
 */
export function useMemoryGame(onGameEnd) {
  const [sequence, setSequence] = useState([]);
  const [playerInput, setPlayerInput] = useState([]);
  const [activeTile, setActiveTile] = useState(null);
  const [isShowingSequence, setIsShowingSequence] = useState(false);
  const [level, setLevel] = useState(0);
  const [isGameActive, setIsGameActive] = useState(false);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong' | null
  const timeoutRef = useRef(null);
  const gameEndRef = useRef(onGameEnd);
  gameEndRef.current = onGameEnd;

  // Generate a random tile index
  const randomTile = () => Math.floor(Math.random() * 4);

  // Get the speed based on current level
  const getSpeed = useCallback((lvl) => {
    const idx = Math.min(lvl, SPEED_TABLE.length - 1);
    return SPEED_TABLE[idx];
  }, []);

  // Show the sequence with timed highlights
  const showSequence = useCallback((seq, lvl) => {
    setIsShowingSequence(true);
    setPlayerInput([]);
    const speed = getSpeed(lvl);

    // Show each tile one at a time
    seq.forEach((tile, i) => {
      timeoutRef.current = setTimeout(() => {
        setActiveTile(tile);
      }, i * (speed + 200));

      timeoutRef.current = setTimeout(() => {
        setActiveTile(null);
      }, i * (speed + 200) + speed);
    });

    // After all tiles shown, enable player input
    timeoutRef.current = setTimeout(() => {
      setIsShowingSequence(false);
    }, seq.length * (speed + 200) + 300);
  }, [getSpeed]);

  // Start a new game
  const startGame = useCallback(() => {
    const initial = [randomTile(), randomTile(), randomTile()];
    setSequence(initial);
    setLevel(1);
    setIsGameActive(true);
    setFeedback(null);

    // Small delay before showing first sequence
    setTimeout(() => {
      showSequence(initial, 0);
    }, 500);
  }, [showSequence]);

  // Handle player tile tap
  const handleTileTap = useCallback((tileIndex) => {
    if (isShowingSequence || !isGameActive) return;

    const newInput = [...playerInput, tileIndex];
    setPlayerInput(newInput);

    // Flash the tile briefly
    setActiveTile(tileIndex);
    setTimeout(() => setActiveTile(null), 200);

    const currentStep = newInput.length - 1;

    // Check if the tap is correct
    if (sequence[currentStep] !== tileIndex) {
      // Wrong! Game over
      setFeedback('wrong');
      setIsGameActive(false);
      setTimeout(() => {
        gameEndRef.current(level);
      }, 800);
      return;
    }

    // Check if the entire sequence was completed
    if (newInput.length === sequence.length) {
      // Correct! Next level
      setFeedback('correct');
      const nextLevel = level + 1;
      setLevel(nextLevel);

      setTimeout(() => {
        setFeedback(null);
        const newSeq = [...sequence, randomTile()];
        setSequence(newSeq);
        showSequence(newSeq, nextLevel - 1);
      }, 800);
    }
  }, [isShowingSequence, isGameActive, playerInput, sequence, level, showSequence]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return {
    sequence,
    playerInput,
    activeTile,
    isShowingSequence,
    level,
    isGameActive,
    feedback,
    startGame,
    handleTileTap,
    tileColors: TILE_COLORS,
  };
}
