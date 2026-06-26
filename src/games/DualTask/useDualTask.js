import { useState, useCallback, useEffect, useRef } from 'react';

const SHAPES = [
  { name: 'circle', label: '⬤', isRound: true },
  { name: 'square', label: '■', isRound: false },
  { name: 'triangle', label: '▲', isRound: false },
  { name: 'diamond', label: '◆', isRound: false },
];

const ROUND_SHAPES = SHAPES.filter((s) => s.isRound);
const ANGULAR_SHAPES = SHAPES.filter((s) => !s.isRound);

const TIME_LIMIT = 90;
const SHAPE_INTERVAL_BASE = 2500; // ms between shapes
const MATH_INTERVALS = [5000, 4500, 4000, 3500, 3000]; // adaptive

function generateMathProblem() {
  const a = Math.floor(Math.random() * 12) + 1;
  const b = Math.floor(Math.random() * 12) + 1;
  const ops = ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];

  let correctAnswer;
  switch (op) {
    case '+': correctAnswer = a + b; break;
    case '-': correctAnswer = a - b; break;
    case '×': correctAnswer = a * b; break;
    default: correctAnswer = a + b;
  }

  // 50% chance to show correct, 50% chance to show wrong
  const showCorrect = Math.random() > 0.5;
  const displayedAnswer = showCorrect
    ? correctAnswer
    : correctAnswer + (Math.random() > 0.5 ? Math.floor(Math.random() * 5) + 1 : -(Math.floor(Math.random() * 5) + 1));

  return {
    text: `${a} ${op} ${b} = ${displayedAnswer}`,
    isTrue: showCorrect,
  };
}

/**
 * Custom hook for Dual-Task game logic.
 */
export function useDualTask(onGameEnd) {
  const [currentShape, setCurrentShape] = useState(null);
  const [mathProblem, setMathProblem] = useState(null);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [score, setScore] = useState(0);
  const [correctShapes, setCorrectShapes] = useState(0);
  const [correctMath, setCorrectMath] = useState(0);
  const [wrongTotal, setWrongTotal] = useState(0);
  const [shapeFeedback, setShapeFeedback] = useState(null);
  const [mathFeedback, setMathFeedback] = useState(null);
  const [isGameActive, setIsGameActive] = useState(false);
  const [level, setLevel] = useState(0);
  const [totalActions, setTotalActions] = useState(0);

  const timerRef = useRef(null);
  const shapeIntervalRef = useRef(null);
  const mathIntervalRef = useRef(null);
  const scoreRef = useRef(0);
  const levelRef = useRef(0);
  const correctShapesRef = useRef(0);
  const correctMathRef = useRef(0);
  const wrongRef = useRef(0);
  const gameEndRef = useRef(onGameEnd);
  gameEndRef.current = onGameEnd;

  // Sync refs
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { levelRef.current = level; }, [level]);
  useEffect(() => { correctShapesRef.current = correctShapes; }, [correctShapes]);
  useEffect(() => { correctMathRef.current = correctMath; }, [correctMath]);
  useEffect(() => { wrongRef.current = wrongTotal; }, [wrongTotal]);

  const spawnShape = useCallback(() => {
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    setCurrentShape(shape);
    setShapeFeedback(null);
  }, []);

  const spawnMath = useCallback(() => {
    setMathProblem(generateMathProblem());
    setMathFeedback(null);
  }, []);

  const startGame = useCallback(() => {
    setScore(0);
    setCorrectShapes(0);
    setCorrectMath(0);
    setWrongTotal(0);
    setTimeLeft(TIME_LIMIT);
    setLevel(0);
    setIsGameActive(true);
    setTotalActions(0);
    setShapeFeedback(null);
    setMathFeedback(null);
    scoreRef.current = 0;
    levelRef.current = 0;
    correctShapesRef.current = 0;
    correctMathRef.current = 0;
    wrongRef.current = 0;

    // Initial spawns
    spawnShape();
    setTimeout(spawnMath, 3000);
  }, [spawnShape, spawnMath]);

  // Handle shape classification: 'round' or 'angular'
  const handleShapeAnswer = useCallback((answer) => {
    if (!isGameActive || !currentShape) return;

    const isCorrect =
      (answer === 'round' && currentShape.isRound) ||
      (answer === 'angular' && !currentShape.isRound);

    if (isCorrect) {
      setScore((s) => s + 5);
      setCorrectShapes((c) => c + 1);
      setShapeFeedback('correct');
    } else {
      setScore((s) => Math.max(0, s - 5));
      setWrongTotal((w) => w + 1);
      setShapeFeedback('wrong');
    }

    setTotalActions((t) => {
      const newTotal = t + 1;
      // Level up every 8 correct actions
      if (newTotal % 8 === 0) {
        setLevel((l) => Math.min(l + 1, MATH_INTERVALS.length - 1));
      }
      return newTotal;
    });

    // Next shape after brief pause
    setTimeout(() => {
      spawnShape();
    }, 600);
  }, [isGameActive, currentShape, spawnShape]);

  // Handle math answer: true or false
  const handleMathAnswer = useCallback((answer) => {
    if (!isGameActive || !mathProblem) return;

    const isCorrect = answer === mathProblem.isTrue;

    if (isCorrect) {
      setScore((s) => s + 15);
      setCorrectMath((c) => c + 1);
      setMathFeedback('correct');
    } else {
      setScore((s) => Math.max(0, s - 5));
      setWrongTotal((w) => w + 1);
      setMathFeedback('wrong');
    }

    // Hide math problem
    setTimeout(() => {
      setMathProblem(null);
      setMathFeedback(null);
    }, 500);
  }, [isGameActive, mathProblem]);

  // Game timer
  useEffect(() => {
    if (!isGameActive) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setIsGameActive(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [isGameActive]);

  // Shape spawn interval
  useEffect(() => {
    if (!isGameActive) return;

    shapeIntervalRef.current = setInterval(() => {
      spawnShape();
    }, SHAPE_INTERVAL_BASE);

    return () => clearInterval(shapeIntervalRef.current);
  }, [isGameActive, spawnShape]);

  // Math spawn interval (adaptive)
  useEffect(() => {
    if (!isGameActive) return;

    const mathInterval = MATH_INTERVALS[Math.min(level, MATH_INTERVALS.length - 1)];
    mathIntervalRef.current = setInterval(() => {
      spawnMath();
    }, mathInterval);

    return () => clearInterval(mathIntervalRef.current);
  }, [isGameActive, level, spawnMath]);

  // End game when time runs out
  useEffect(() => {
    if (timeLeft === 0 && !isGameActive) {
      const finalScore = Math.max(0, correctShapesRef.current * 5 + correctMathRef.current * 15 - wrongRef.current * 5);
      gameEndRef.current(finalScore, levelRef.current + 1);
    }
  }, [timeLeft, isGameActive]);

  // Cleanup
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearInterval(shapeIntervalRef.current);
      clearInterval(mathIntervalRef.current);
    };
  }, []);

  return {
    currentShape,
    mathProblem,
    timeLeft,
    score,
    correctShapes,
    correctMath,
    wrongTotal,
    shapeFeedback,
    mathFeedback,
    isGameActive,
    level,
    startGame,
    handleShapeAnswer,
    handleMathAnswer,
  };
}
