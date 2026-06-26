import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Trophy, Timer, Target, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStroopGame } from './useStroopGame';
import { useGameSession } from '../../hooks/useGameSession';
import { getGameMeta } from '../../data/gamesMeta';
import Modal from '../../components/Modal';
import Button from '../../components/Button';

const meta = getGameMeta('stroop_reaction');

export default function StroopReaction() {
  const navigate = useNavigate();
  const { phase, result, startGame: startSession, endGame, restart } = useGameSession('stroop_reaction');

  const onGameEnd = useCallback((finalScore, levelReached) => {
    endGame(finalScore, levelReached);
  }, [endGame]);

  const {
    wordText,
    inkColor,
    timeLeft,
    score,
    correctCount,
    wrongCount,
    feedback,
    isGameActive,
    startGame: startStroop,
    handleAnswer,
    colors,
    avgReactionTime,
  } = useStroopGame(onGameEnd);

  const handleStart = () => {
    startSession();
    startStroop();
  };

  // Timer progress percentage
  const timerPercent = (timeLeft / 60) * 100;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative">
      {/* Ambient glow */}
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
      <Modal isOpen={phase === 'instructions'} onClose={() => navigate('/')} title={meta.name}>
        <div className="space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl" style={{ backgroundColor: `${meta.color}20` }}>
              <meta.Icon size={28} style={{ color: meta.color }} />
            </div>
            <span className="text-sm font-medium px-3 py-1 rounded-full" style={{ color: meta.color, backgroundColor: `${meta.color}15` }}>
              {meta.category}
            </span>
          </div>

          {/* Demo */}
          <div className="glass rounded-xl p-4 text-center">
            <p className="text-xs text-text-muted mb-2">Ejemplo:</p>
            <p className="text-3xl font-extrabold" style={{ color: '#3b82f6' }}>ROJO</p>
            <p className="text-xs text-text-muted mt-2">La respuesta correcta es <span className="font-bold text-blue-400">AZUL</span> (color de la tinta)</p>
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

          <Button onClick={handleStart} color={meta.color} fullWidth size="lg" className="mt-6">
            <Zap size={20} />
            ¡Comenzar!
          </Button>
        </div>
      </Modal>

      {/* Game Area */}
      {phase === 'playing' && (
        <div className="flex flex-col items-center gap-6 w-full max-w-md relative z-10">
          {/* Top bar: timer + score */}
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-2 glass rounded-xl px-4 py-2">
              <Timer size={16} className="text-cyan-accent" />
              <span className={`font-bold text-lg tabular-nums ${timeLeft <= 10 ? 'text-error' : 'text-text-primary'}`}>
                {timeLeft}s
              </span>
            </div>
            <div className="flex items-center gap-2 glass rounded-xl px-4 py-2">
              <Target size={16} className="text-cyan-accent" />
              <span className="font-bold text-lg tabular-nums">{score}</span>
            </div>
          </div>

          {/* Timer bar */}
          <div className="w-full h-1.5 bg-elevated rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: meta.color }}
              animate={{ width: `${timerPercent}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          {/* Word display */}
          <motion.div
            className={`
              glass rounded-2xl p-8 sm:p-12 w-full flex items-center justify-center min-h-[160px]
              ${feedback === 'correct' ? 'ring-2 ring-success' : ''}
              ${feedback === 'wrong' ? 'ring-2 ring-error animate-shake' : ''}
            `}
            key={wordText + inkColor}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.15 }}
          >
            <p className="text-4xl sm:text-5xl font-extrabold select-none" style={{ color: inkColor }}>
              {wordText}
            </p>
          </motion.div>

          {/* Score counters */}
          <div className="flex gap-4 text-sm">
            <span className="text-success">✓ {correctCount}</span>
            <span className="text-error">✗ {wrongCount}</span>
          </div>

          {/* Color buttons */}
          <div className="grid grid-cols-2 gap-3 w-full">
            {colors.map((color) => (
              <motion.button
                key={color.name}
                className="py-4 rounded-xl font-bold text-white text-lg cursor-pointer"
                style={{ backgroundColor: color.hex }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleAnswer(color.name)}
                disabled={!isGameActive}
              >
                {color.name}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Results Modal */}
      <Modal isOpen={phase === 'results'} onClose={() => navigate('/')} title="¡Tiempo!" showClose={false}>
        {result && (
          <div className="text-center space-y-5">
            <motion.div className="animate-count-up">
              <p className="text-6xl font-extrabold" style={{ color: meta.color }}>{result.score}</p>
              <p className="text-text-muted text-sm mt-1">puntos</p>
            </motion.div>

            <div className="glass rounded-xl p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Respuestas correctas</span>
                <span className="font-semibold text-success">{correctCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Errores</span>
                <span className="font-semibold text-error">{wrongCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Tiempo promedio</span>
                <span className="font-semibold">{avgReactionTime}ms</span>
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
              <Button onClick={restart} color={meta.color} fullWidth>
                <RotateCcw size={18} />
                Jugar de nuevo
              </Button>
              <Button onClick={() => navigate('/')} variant="outline" color={meta.color} fullWidth>
                Inicio
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
