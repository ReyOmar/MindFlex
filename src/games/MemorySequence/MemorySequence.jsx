import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Trophy, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useMemoryGame } from './useMemoryGame';
import { useGameSession } from '../../hooks/useGameSession';
import { getGameMeta } from '../../data/gamesMeta';
import { memoryScore } from '../../utils/scoring';
import Modal from '../../components/Modal';
import Button from '../../components/Button';

const meta = getGameMeta('memory_sequence');

export default function MemorySequence() {
  const navigate = useNavigate();
  const { phase, result, startGame: startSession, endGame, restart } = useGameSession('memory_sequence');

  const onGameEnd = useCallback((levelReached) => {
    const score = memoryScore(levelReached);
    endGame(score, levelReached);
  }, [endGame]);

  const {
    activeTile,
    isShowingSequence,
    level,
    isGameActive,
    feedback,
    startGame: startMemory,
    handleTileTap,
    tileColors,
  } = useMemoryGame(onGameEnd);

  const handleStart = () => {
    startSession();
    startMemory();
  };

  const handleRestart = () => {
    restart();
  };

  const tileClassMap = {
    red: 'tile-red',
    blue: 'tile-blue',
    green: 'tile-green',
    yellow: 'tile-yellow',
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative">
      {/* Ambient background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full opacity-5 blur-[100px]" style={{ background: meta.color }} />
      </div>

      {/* Back button */}
      <button
        onClick={() => navigate('/')}
        className="absolute top-4 left-4 p-2 rounded-xl hover:bg-elevated transition-colors text-text-muted hover:text-text-primary z-10"
      >
        <ArrowLeft size={24} />
      </button>

      {/* Instructions Modal */}
      <Modal
        isOpen={phase === 'instructions'}
        onClose={() => navigate('/')}
        title={meta.name}
        showClose={true}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl" style={{ backgroundColor: `${meta.color}20` }}>
              <meta.Icon size={28} style={{ color: meta.color }} />
            </div>
            <span className="text-sm font-medium px-3 py-1 rounded-full" style={{ color: meta.color, backgroundColor: `${meta.color}15` }}>
              {meta.category}
            </span>
          </div>

          <ul className="space-y-3">
            {meta.instructions.map((inst, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-text-muted">
                <span className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: `${meta.color}20`, color: meta.color }}>
                  {i + 1}
                </span>
                <span>{inst}</span>
              </li>
            ))}
          </ul>

          <Button
            onClick={handleStart}
            color={meta.color}
            fullWidth
            size="lg"
            className="mt-6"
          >
            <Zap size={20} />
            ¡Comenzar!
          </Button>
        </div>
      </Modal>

      {/* Game Area */}
      {phase === 'playing' && (
        <div className="flex flex-col items-center gap-6 relative z-10">
          {/* Level display */}
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-text-muted text-sm mb-1">Nivel</p>
            <p className="text-4xl font-bold" style={{ color: meta.color }}>
              {level}
            </p>
          </motion.div>

          {/* Status */}
          <motion.p
            className={`text-sm font-medium h-6 ${
              feedback === 'correct' ? 'text-success' :
              feedback === 'wrong' ? 'text-error' :
              isShowingSequence ? 'text-warning' :
              'text-text-muted'
            }`}
            key={feedback || (isShowingSequence ? 'showing' : 'waiting')}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {feedback === 'correct' ? '¡Correcto! 🎉' :
             feedback === 'wrong' ? '¡Incorrecto! 😢' :
             isShowingSequence ? 'Observa la secuencia...' :
             isGameActive ? '¡Tu turno!' : ''}
          </motion.p>

          {/* 2x2 Tile Grid */}
          <div className={`grid grid-cols-2 gap-3 sm:gap-4 ${feedback === 'wrong' ? 'animate-shake' : ''}`}>
            {tileColors.map((color, i) => (
              <motion.button
                key={color}
                className={`
                  w-28 h-28 sm:w-36 sm:h-36 rounded-2xl transition-all duration-150
                  ${tileClassMap[color]}
                  ${activeTile === i ? 'active' : 'opacity-70'}
                  ${isShowingSequence || !isGameActive ? 'cursor-default' : 'cursor-pointer'}
                `}
                whileTap={isShowingSequence || !isGameActive ? {} : { scale: 0.92 }}
                onClick={() => handleTileTap(i)}
                disabled={isShowingSequence || !isGameActive}
              />
            ))}
          </div>
        </div>
      )}

      {/* Results Modal */}
      <Modal
        isOpen={phase === 'results'}
        onClose={() => navigate('/')}
        title="¡Juego Terminado!"
        showClose={false}
      >
        {result && (
          <div className="text-center space-y-5">
            <motion.div
              className="animate-count-up"
            >
              <p className="text-6xl font-extrabold" style={{ color: meta.color }}>
                {result.score}
              </p>
              <p className="text-text-muted text-sm mt-1">puntos</p>
            </motion.div>

            <div className="glass rounded-xl p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Nivel alcanzado</span>
                <span className="font-semibold">{result.levelReached}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Mejor puntaje</span>
                <span className="font-semibold flex items-center gap-1">
                  <Trophy size={14} style={{ color: meta.color }} />
                  {result.bestScore}
                </span>
              </div>
              {result.isNewBest && (
                <motion.p
                  className="text-success text-sm font-semibold text-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                >
                  🏆 ¡Nuevo récord personal!
                </motion.p>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleRestart}
                color={meta.color}
                fullWidth
              >
                <RotateCcw size={18} />
                Jugar de nuevo
              </Button>
              <Button
                onClick={() => navigate('/')}
                variant="outline"
                color={meta.color}
                fullWidth
              >
                Inicio
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
