// Scoring and point calculation utilities

/**
 * Calculate bonus points based on reaction time (ms).
 * Faster = higher bonus. Capped at 10.
 */
export function reactionBonus(reactionTimeMs) {
  if (reactionTimeMs <= 0) return 0;
  return Math.min(10, Math.round((100 / reactionTimeMs) * 10));
}

/**
 * Calculate total score for Stroop game.
 * @param {number} correctAnswers
 * @param {number} avgReactionMs - average reaction time in ms
 */
export function stroopScore(correctAnswers, avgReactionMs) {
  const baseScore = correctAnswers * 10;
  const bonus = correctAnswers * reactionBonus(avgReactionMs);
  return baseScore + bonus;
}

/**
 * Calculate total score for Dual-Task game.
 * @param {number} correctShapes
 * @param {number} correctMath
 * @param {number} wrongTotal
 */
export function dualTaskScore(correctShapes, correctMath, wrongTotal) {
  return Math.max(0, correctShapes * 5 + correctMath * 15 - wrongTotal * 5);
}

/**
 * Calculate Memory Sequence score.
 * @param {number} levelReached
 */
export function memoryScore(levelReached) {
  return levelReached * 10;
}

/**
 * Calculate Logic Patterns score.
 * @param {Array} answers - array of { correct: boolean, level: number }
 */
export function logicScore(answers) {
  let score = 0;
  let streak = 0;
  for (const a of answers) {
    if (a.correct) {
      streak++;
      score += a.level * 10 + (streak > 1 ? streak * 2 : 0);
    } else {
      streak = 0;
    }
  }
  return score;
}
