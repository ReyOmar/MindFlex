import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Trophy } from 'lucide-react';

/**
 * Dashboard game card with glow effects and best score display.
 */
export default function GameCard({ game, bestScore, index }) {
  const navigate = useNavigate();
  const Icon = game.Icon;

  const glowMap = {
    memory_sequence: 'glow-violet',
    stroop_reaction: 'glow-cyan',
    dual_task: 'glow-lime',
    logic_patterns: 'glow-pink',
  };

  return (
    <motion.div
      className={`
        relative overflow-hidden rounded-2xl p-5 cursor-pointer
        bg-surface border border-border
        hover:border-transparent transition-all duration-300
      `}
      style={{
        '--card-color': game.color,
        '--card-glow': game.colorLight,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      whileHover={{
        scale: 1.03,
        boxShadow: `0 0 30px ${game.color}33, 0 0 60px ${game.color}11`,
      }}
      whileTap={{ scale: 0.98 }}
      onClick={() => navigate(game.path)}
    >
      {/* Background gradient accent */}
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: game.color }}
      />

      {/* Icon + Category */}
      <div className="flex items-start justify-between mb-3">
        <div
          className="p-3 rounded-xl"
          style={{ backgroundColor: `${game.color}20` }}
        >
          <Icon size={28} style={{ color: game.color }} />
        </div>
        <span
          className="text-xs font-medium px-2.5 py-1 rounded-full"
          style={{
            color: game.color,
            backgroundColor: `${game.color}15`,
          }}
        >
          {game.category}
        </span>
      </div>

      {/* Title */}
      <h3 className="text-lg font-bold text-text-primary mb-1">
        {game.name}
      </h3>

      {/* Description */}
      <p className="text-sm text-text-muted leading-relaxed mb-4">
        {game.description}
      </p>

      {/* Best Score */}
      <div className="flex items-center gap-2 text-text-dim">
        <Trophy size={14} style={{ color: game.color }} />
        <span className="text-xs font-medium">
          Mejor: <span style={{ color: game.color }}>{bestScore || 0}</span>
        </span>
      </div>
    </motion.div>
  );
}
