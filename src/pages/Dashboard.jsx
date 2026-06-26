import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame, Star, Brain, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GameCard from '../components/GameCard';
import { useLocalStorage } from '../hooks/useLocalStorage';
import GAMES_META from '../data/gamesMeta';

export default function Dashboard() {
  const { profile, bestScores } = useLocalStorage();
  const navigate = useNavigate();

  // Daily recommended game — rotate based on day of year
  const recommendedGame = useMemo(() => {
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000
    );
    return GAMES_META[dayOfYear % GAMES_META.length];
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 lg:py-10">
      {/* Header — mobile only (desktop has sidebar) */}
      <div className="lg:hidden flex items-center gap-3 mb-6">
        <div className="p-2 rounded-xl bg-violet-accent/20">
          <Brain size={28} className="text-violet-accent" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">MindFlex</h1>
          <p className="text-xs text-text-dim">Entrenamiento Cerebral</p>
        </div>
      </div>

      {/* Stats Row */}
      <motion.div
        className="grid grid-cols-2 gap-3 mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Streak */}
        <div className="glass rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-warning/15">
            <Flame size={22} className="text-warning" />
          </div>
          <div>
            <p className="text-2xl font-bold">{profile.currentStreak}</p>
            <p className="text-xs text-text-muted">Racha diaria</p>
          </div>
        </div>

        {/* Total Points */}
        <div className="glass rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-violet-accent/15">
            <Star size={22} className="text-violet-accent" />
          </div>
          <div>
            <p className="text-2xl font-bold">{profile.totalPoints.toLocaleString()}</p>
            <p className="text-xs text-text-muted">Puntos totales</p>
          </div>
        </div>
      </motion.div>

      {/* Daily Recommendation */}
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        <div
          className="relative overflow-hidden rounded-2xl p-5 cursor-pointer border border-transparent"
          style={{
            background: `linear-gradient(135deg, ${recommendedGame.color}18, ${recommendedGame.color}08)`,
            borderColor: `${recommendedGame.color}30`,
          }}
          onClick={() => navigate(recommendedGame.path)}
        >
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={16} style={{ color: recommendedGame.color }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: recommendedGame.color }}>
              Juego del día
            </span>
          </div>
          <h3 className="text-lg font-bold text-text-primary mb-1">{recommendedGame.name}</h3>
          <p className="text-sm text-text-muted">{recommendedGame.description}</p>

          {/* Decorative gradient */}
          <div
            className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-10 blur-3xl pointer-events-none"
            style={{ background: recommendedGame.color }}
          />
        </div>
      </motion.div>

      {/* Games Grid */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-text-primary mb-4">Juegos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {GAMES_META.map((game, i) => (
            <GameCard
              key={game.id}
              game={game}
              bestScore={bestScores[game.id]}
              index={i}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
