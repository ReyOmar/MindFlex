import { useState, useCallback, useEffect, useRef } from 'react';

const COLORS = [
  { name: 'ROJO', hex: '#ef4444' },
  { name: 'AZUL', hex: '#3b82f6' },
  { name: 'VERDE', hex: '#22c55e' },
  { name: 'AMARILLO', hex: '#eab308' },
];

const TIME_LIMIT = 60; // seconds
const RESPONSE_WINDOWS = [3000, 2500, 2000, 1800, 1500]; // ms, adaptive

/**
 * Custom hook for Stroop Reaction game logic.
 */
export function useStroopGame(onGameEnd) {
  const [wordText, setWordText] = useState('');
  const [inkColor, setInkColor] = useState('');
  const [correctColorName, setCorrectColorName] = useState('');
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [totalReactionTime, setTotalReactionTime] = useState(0);
  const [stimulusCount, setStimulusCount] = useState(0);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong' | null
  const [isGameActive, setIsGameActive] = useState(false);
  const [level, setLevel] = useState(0);
  const stimulusTimeRef = useRef(0);
  const timerRef = useRef(null);
  const feedbackTimeoutRef = useRef(null);
  const gameEndRef = useRef(onGameEnd);
  gameEndRef.current = onGameEnd;

  // Generate a new stimulus where word ≠ ink color
  const generateStimulus = useCallback(() => {
    const wordIndex = Math.floor(Math.random() * COLORS.length);
    let inkIndex;
    do {
      inkIndex = Math.floor(Math.random() * COLORS.length);
    } while (inkIndex === wordIndex);

    setWordText(COLORS[wordIndex].name);
    setInkColor(COLORS[inkIndex].hex);
    setCorrectColorName(COLORS[inkIndex].name);
    stimulusTimeRef.current = Date.now();
    setFeedback(null);
  }, []);

  // Start the game
  const startGame = useCallback(() => {
    setScore(0);
    setCorrectCount(0);
    setWrongCount(0);
    setTotalReactionTime(0);
    setStimulusCount(0);
    setTimeLeft(TIME_LIMIT);
    setLevel(0);
    setIsGameActive(true);
    generateStimulus();
  }, [generateStimulus]);

  // Handle player answer
  const handleAnswer = useCallback((colorName) => {
    if (!isGameActive) return;

    const reactionTime = Date.now() - stimulusTimeRef.current;
    const newStimulusCount = stimulusCount + 1;
    setStimulusCount(newStimulusCount);

    if (colorName === correctColorName) {
      // Correct answer
      const bonus = Math.min(10, Math.round((100 / reactionTime) * 10));
      const points = 10 + bonus;
      setScore((s) => s + points);
      setCorrectCount((c) => c + 1);
      setTotalReactionTime((t) => t + reactionTime);
      setFeedback('correct');

      // Adaptive difficulty: check every 10 stimuli
      if (newStimulusCount % 10 === 0) {
        setLevel((l) => Math.min(l + 1, RESPONSE_WINDOWS.length - 1));
      }
    } else {
      // Wrong answer
      setFeedback('wrong');
      setWrongCount((w) => w + 1);
    }

    // Brief feedback then next stimulus
    feedbackTimeoutRef.current = setTimeout(() => {
      generateStimulus();
    }, 400);
  }, [isGameActive, correctColorName, stimulusCount, generateStimulus]);

  // Countdown timer
  useEffect(() => {
    if (!isGameActive) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          setIsGameActive(false);
          // Use latest score via a small timeout to ensure state updates
          setTimeout(() => {
            // We need to read the latest state — use a ref trick
          }, 50);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isGameActive]);

  // End game when time runs out
  useEffect(() => {
    if (timeLeft === 0 && !isGameActive) {
      gameEndRef.current(score, level + 1);
    }
  }, [timeLeft, isGameActive, score, level]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearTimeout(feedbackTimeoutRef.current);
    };
  }, []);

  return {
    wordText,
    inkColor,
    timeLeft,
    score,
    correctCount,
    wrongCount,
    feedback,
    isGameActive,
    level,
    startGame,
    handleAnswer,
    colors: COLORS,
    avgReactionTime: correctCount > 0 ? Math.round(totalReactionTime / correctCount) : 0,
  };
}
