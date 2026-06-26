import { useState, useCallback, useRef } from 'react';

/**
 * Pattern generator for Logic Patterns game.
 * Generates sequences of increasing complexity based on level.
 */

// Level 1-3: Simple repetition (A B A B ?)
function generateRepeatPattern() {
  const pool = ['🔴', '🔵', '🟢', '🟡', '🟣', '🟠'];
  const a = pool[Math.floor(Math.random() * pool.length)];
  let b;
  do { b = pool[Math.floor(Math.random() * pool.length)]; } while (b === a);

  const pattern = [a, b, a, b];
  const answer = a;
  const options = generateOptions(answer, pool);
  return { sequence: pattern, answer, options };
}

// Level 4-6: Arithmetic progression (2, 4, 6, 8, ?)
function generateArithmeticPattern() {
  const start = Math.floor(Math.random() * 10) + 1;
  const step = Math.floor(Math.random() * 5) + 1;
  const len = 4;
  const pattern = [];
  for (let i = 0; i < len; i++) {
    pattern.push(start + step * i);
  }
  const answer = start + step * len;
  const options = generateNumericOptions(answer);
  return { sequence: pattern.map(String), answer: String(answer), options: options.map(String) };
}

// Level 7-9: Geometric / multiply pattern (2, 4, 8, 16, ?)
function generateGeometricPattern() {
  const start = Math.floor(Math.random() * 3) + 2;
  const ratio = Math.floor(Math.random() * 2) + 2;
  const pattern = [];
  let val = start;
  for (let i = 0; i < 4; i++) {
    pattern.push(val);
    val *= ratio;
  }
  const answer = val;
  const options = generateNumericOptions(answer);
  return { sequence: pattern.map(String), answer: String(answer), options: options.map(String) };
}

// Level 10+: Alternating pattern (1, A, 2, B, 3, ?)
function generateAlternatingPattern() {
  const numbers = [];
  const letters = [];
  const startNum = Math.floor(Math.random() * 5) + 1;
  const startLetter = Math.floor(Math.random() * 20);

  for (let i = 0; i < 3; i++) {
    numbers.push(startNum + i);
    letters.push(String.fromCharCode(65 + startLetter + i));
  }

  const pattern = [];
  for (let i = 0; i < 3; i++) {
    pattern.push(String(numbers[i]));
    pattern.push(letters[i]);
  }

  // Missing is the next number
  const answer = String(startNum + 3);
  const options = generateNumericOptions(parseInt(answer));
  return { sequence: pattern, answer: String(answer), options: options.map(String) };
}

// Level 7-9 alternative: combined (skip count with pattern)
function generateSkipPattern() {
  const start = Math.floor(Math.random() * 5) + 1;
  const increments = [1, 2, 3, 4]; // increasing increments
  const pattern = [start];
  let current = start;
  for (let i = 0; i < 3; i++) {
    current += increments[i];
    pattern.push(current);
  }
  const answer = current + increments[3];
  const options = generateNumericOptions(answer);
  return { sequence: pattern.map(String), answer: String(answer), options: options.map(String) };
}

function generateOptions(correct, pool) {
  const opts = new Set([correct]);
  while (opts.size < 4) {
    opts.add(pool[Math.floor(Math.random() * pool.length)]);
  }
  return shuffleArray([...opts]);
}

function generateNumericOptions(correct) {
  const opts = new Set([correct]);
  while (opts.size < 4) {
    const offset = (Math.floor(Math.random() * 6) + 1) * (Math.random() > 0.5 ? 1 : -1);
    opts.add(correct + offset);
  }
  return shuffleArray([...opts]);
}

function shuffleArray(arr) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function generatePatternForLevel(level) {
  if (level <= 3) return generateRepeatPattern();
  if (level <= 6) return generateArithmeticPattern();
  if (level <= 9) {
    return Math.random() > 0.5 ? generateGeometricPattern() : generateSkipPattern();
  }
  return generateAlternatingPattern();
}

const MAX_ROUNDS = 15;

/**
 * Custom hook for Logic Patterns game.
 */
export function useLogicGame(onGameEnd) {
  const [pattern, setPattern] = useState(null);
  const [level, setLevel] = useState(1);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [consecutiveErrors, setConsecutiveErrors] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isGameActive, setIsGameActive] = useState(false);
  const [answers, setAnswers] = useState([]);

  const gameEndRef = useRef(onGameEnd);
  gameEndRef.current = onGameEnd;

  const generateNextRound = useCallback((lvl) => {
    const p = generatePatternForLevel(lvl);
    setPattern(p);
    setFeedback(null);
    setSelectedOption(null);
  }, []);

  const startGame = useCallback(() => {
    setLevel(1);
    setRound(1);
    setScore(0);
    setConsecutiveErrors(0);
    setStreak(0);
    setIsGameActive(true);
    setAnswers([]);
    generateNextRound(1);
  }, [generateNextRound]);

  const handleAnswer = useCallback((option) => {
    if (!isGameActive || !pattern || feedback) return;

    setSelectedOption(option);
    const isCorrect = option === pattern.answer;

    if (isCorrect) {
      const newStreak = streak + 1;
      const points = level * 10 + (newStreak > 1 ? newStreak * 2 : 0);
      setScore((s) => s + points);
      setStreak(newStreak);
      setConsecutiveErrors(0);
      setFeedback('correct');
      setAnswers((a) => [...a, { correct: true, level }]);

      const newLevel = level + 1;
      const newRound = round + 1;

      setTimeout(() => {
        if (newRound > MAX_ROUNDS) {
          // Max rounds reached
          setIsGameActive(false);
          const finalScore = score + points;
          gameEndRef.current(finalScore, newLevel - 1);
        } else {
          setLevel(newLevel);
          setRound(newRound);
          generateNextRound(newLevel);
        }
      }, 1000);
    } else {
      const newErrors = consecutiveErrors + 1;
      setConsecutiveErrors(newErrors);
      setStreak(0);
      setFeedback('wrong');
      setAnswers((a) => [...a, { correct: false, level }]);

      setTimeout(() => {
        if (newErrors >= 2) {
          // 2 consecutive errors = game over
          setIsGameActive(false);
          gameEndRef.current(score, level);
        } else {
          // Same level, new round
          const newRound = round + 1;
          if (newRound > MAX_ROUNDS) {
            setIsGameActive(false);
            gameEndRef.current(score, level);
          } else {
            setRound(newRound);
            generateNextRound(level);
          }
        }
      }, 1000);
    }
  }, [isGameActive, pattern, feedback, level, round, score, streak, consecutiveErrors, generateNextRound]);

  return {
    pattern,
    level,
    round,
    score,
    consecutiveErrors,
    streak,
    feedback,
    selectedOption,
    isGameActive,
    startGame,
    handleAnswer,
    maxRounds: MAX_ROUNDS,
  };
}
