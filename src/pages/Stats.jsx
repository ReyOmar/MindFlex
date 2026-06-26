import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Area, AreaChart,
} from 'recharts';
import { TrendingUp, Brain, Zap, Split, Puzzle } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import GAMES_META from '../data/gamesMeta';
import { formatDateShort, getLastNDays } from '../utils/dateUtils';

const CATEGORY_ICONS = {
  memory_sequence: Brain,
  stroop_reaction: Zap,
  dual_task: Split,
  logic_patterns: Puzzle,
};

export default function Stats() {
  const { gameHistory, bestScores } = useLocalStorage();

  // Build chart data: last 14 days, average score per game per day
  const chartData = useMemo(() => {
    const days = getLastNDays(14);

    return days.map((day) => {
      const dayEntries = gameHistory.filter((e) => e.date === day);
      const point = { date: formatDateShort(day) };

      for (const game of GAMES_META) {
        const gameEntries = dayEntries.filter((e) => e.game === game.id);
        if (gameEntries.length > 0) {
          point[game.id] = Math.round(
            gameEntries.reduce((sum, e) => sum + e.score, 0) / gameEntries.length
          );
        }
      }

      return point;
    });
  }, [gameHistory]);

  // Per-game stats
  const gameStats = useMemo(() => {
    return GAMES_META.map((game) => {
      const entries = gameHistory.filter((e) => e.game === game.id);
      const totalGames = entries.length;
      const avgScore = totalGames > 0
        ? Math.round(entries.reduce((s, e) => s + e.score, 0) / totalGames)
        : 0;
      const best = bestScores[game.id] || 0;
      const lastPlayed = entries.length > 0 ? entries[entries.length - 1] : null;

      return { ...game, totalGames, avgScore, best, lastPlayed };
    });
  }, [gameHistory, bestScores]);

  const hasData = gameHistory.length > 0;

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="glass-strong rounded-xl p-3 text-sm border border-border">
        <p className="font-semibold text-text-primary mb-2">{label}</p>
        {payload.map((entry) => {
          const game = GAMES_META.find((g) => g.id === entry.dataKey);
          return (
            <div key={entry.dataKey} className="flex items-center gap-2 text-xs mb-1">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-text-muted">{game?.shortName}:</span>
              <span className="font-semibold" style={{ color: entry.color }}>{entry.value}</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 lg:py-10">
      {/* Header */}
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 mb-2">
          <TrendingUp size={24} className="text-violet-accent" />
          <h1 className="text-2xl font-bold">Tu Progreso</h1>
        </div>
        <p className="text-text-muted text-sm">
          Evolución de tus puntuaciones en los últimos 14 días
        </p>
      </motion.div>

      {/* Main Chart */}
      <motion.div
        className="glass rounded-2xl p-4 sm:p-6 mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {hasData ? (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <defs>
                {GAMES_META.map((game) => (
                  <linearGradient key={game.id} id={`gradient-${game.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={game.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={game.color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2e2e5a" />
              <XAxis
                dataKey="date"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              {GAMES_META.map((game) => (
                <Area
                  key={game.id}
                  type="monotone"
                  dataKey={game.id}
                  stroke={game.color}
                  fill={`url(#gradient-${game.id})`}
                  strokeWidth={2}
                  dot={{ r: 3, fill: game.color }}
                  connectNulls
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex flex-col items-center justify-center h-[280px] text-text-muted">
            <Brain size={48} className="mb-4 opacity-30" />
            <p className="text-lg font-medium">Sin datos aún</p>
            <p className="text-sm mt-1">¡Juega tu primera partida para ver tu progreso!</p>
          </div>
        )}

        {/* Legend */}
        {hasData && (
          <div className="flex flex-wrap gap-4 mt-4 justify-center">
            {GAMES_META.map((game) => (
              <div key={game.id} className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: game.color }} />
                <span className="text-text-muted">{game.shortName}</span>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Per-game Stats */}
      <h2 className="text-lg font-semibold mb-4">Estadísticas por Juego</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {gameStats.map((game, i) => {
          const IconComp = CATEGORY_ICONS[game.id];
          return (
            <motion.div
              key={game.id}
              className="glass rounded-2xl p-5"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl" style={{ backgroundColor: `${game.color}20` }}>
                  <IconComp size={20} style={{ color: game.color }} />
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary">{game.shortName}</h3>
                  <p className="text-xs text-text-dim">{game.category}</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Partidas jugadas</span>
                  <span className="font-semibold">{game.totalGames}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Mejor puntaje</span>
                  <span className="font-semibold" style={{ color: game.color }}>{game.best}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Promedio</span>
                  <span className="font-semibold">{game.avgScore}</span>
                </div>
                {game.lastPlayed && (
                  <div className="flex justify-between text-sm">
                    <span className="text-text-muted">Último juego</span>
                    <span className="font-semibold text-text-dim">
                      {formatDateShort(game.lastPlayed.date)}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
