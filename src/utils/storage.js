// localStorage CRUD helpers for MindFlex data persistence

const STORAGE_KEY = 'mindflex_data';

const DEFAULT_DATA = {
  profile: {
    totalPoints: 0,
    currentStreak: 0,
    lastPlayedDate: null,
  },
  gameHistory: [],
  bestScores: {
    memory_sequence: 0,
    stroop_reaction: 0,
    dual_task: 0,
    logic_patterns: 0,
  },
};

/**
 * Get all MindFlex data from localStorage.
 * Returns default structure if nothing stored.
 */
export function getData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_DATA),
      ...parsed,
      profile: { ...DEFAULT_DATA.profile, ...parsed.profile },
      bestScores: { ...DEFAULT_DATA.bestScores, ...parsed.bestScores },
    };
  } catch {
    return structuredClone(DEFAULT_DATA);
  }
}

/**
 * Overwrite all MindFlex data.
 */
export function setData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Save a game result: appends history entry, updates best score, streak, and total points.
 */
export function saveGameResult(gameId, score, levelReached) {
  const data = getData();
  const today = new Date().toISOString().slice(0, 10);

  data.gameHistory.push({
    game: gameId,
    date: today,
    score,
    levelReached,
  });

  if (score > (data.bestScores[gameId] || 0)) {
    data.bestScores[gameId] = score;
  }

  data.profile.totalPoints += score;

  const lastPlayed = data.profile.lastPlayedDate;
  if (lastPlayed === today) {
    // Already played today, streak unchanged
  } else if (lastPlayed === getYesterday(today)) {
    data.profile.currentStreak += 1;
  } else {
    data.profile.currentStreak = 1;
  }
  data.profile.lastPlayedDate = today;

  setData(data);
  return data;
}

/**
 * Get game history, optionally filtered by gameId.
 */
export function getGameHistory(gameId) {
  const data = getData();
  if (!gameId) return data.gameHistory;
  return data.gameHistory.filter((entry) => entry.game === gameId);
}

function getYesterday(todayStr) {
  const d = new Date(todayStr + 'T00:00:00');
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Reset all data to defaults.
 */
export function resetAll() {
  setData(structuredClone(DEFAULT_DATA));
}

export { DEFAULT_DATA };
