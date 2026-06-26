import { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, RotateCcw, Trophy, Timer, Target, Zap, Check, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDualTask } from './useDualTask';
import { useGameSession } from '../../hooks/useGameSession';
import { getGameMeta } from '../../data/gamesMeta';
import Modal from '../../components/Modal';
import Button from '../../components/Button';

const meta = getGameMeta('dual_task');

export default function DualTask() {
  const navigate = useNavigate();
  const { phase, result, startGame: startSession, endGame, restart } = useGameSession('dual_task');

  const onGameEnd = useCallback((finalScore, levelReached) => {
    endGame(finalScore, levelReached);
  }, [endGame]);

  const {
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
    startGame: startDual,
    handleShapeAnswer,
    handleMathAnswer,
  } = useDualTask(onGameEnd);

  const handleStart = () => {
    startSession();
    startDual();
  };

  const timerPercent = (timeLeft / 90) * 100;

  const shapeColors = {
    circle: '#22d3ee',
    square: '#a855f7',
    triangle: '#f472b6',
    diamond: '#eab308',
  };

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
        <div className="flex flex-col items-center gap-4 w-full max-w-md relative z-10">
          {/* Top bar */}
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-2 glass rounded-xl px-4 py-2">
              <Timer size={16} className="text-lime-accent" />
              <span className={`font-bold text-lg tabular-nums ${timeLeft <= 10 ? 'text-error' : 'text-text-primary'}`}>
                {timeLeft}s
              </span>
            </div>
            <div className="flex items-center gap-2 glass rounded-xl px-4 py-2">
              <Target size={16} className="text-lime-accent" />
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

          {/* Shape Display Area */}
          <div className={`
            glass rounded-2xl p-8 w-full flex items-center justify-center min-h-[200px] relative
            ${shapeFeedback === 'correct' ? 'ring-2 ring-success' : ''}
            ${shapeFeedback === 'wrong' ? 'ring-2 ring-error animate-shake' : ''}
          `}>
            <AnimatePresence mode="wait">
              {currentShape && (
                <motion.div
                  key={currentShape.name + Date.now()}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.2 }}
                  className="text-8xl select-none"
                  style={{ color: shapeColors[currentShape.name] || '#fff' }}
                >
                  {currentShape.label}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Shape instruction */}
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-4 text-xs text-text-dim">
              <span>◀ Redonda</span>
              <span>Angular ▶</span>
            </div>
          </div>

          {/* Shape buttons */}
          <div className="grid grid-cols-2 gap-3 w-full">
            <motion.button
              className="py-4 rounded-xl font-bold text-white text-base cursor-pointer bg-cyan-accent/80 hover:bg-cyan-accent flex items-center justify-center gap-2"
              whileTap={{ scale: 0.95 }}
              onClick={() => handleShapeAnswer('round')}
              disabled={!isGameActive}
            >
              <ChevronLeft size={20} />
              Redonda
            </motion.button>
            <motion.button
              className="py-4 rounded-xl font-bold text-white text-base cursor-pointer bg-violet-accent/80 hover:bg-violet-accent flex items-center justify-center gap-2"
              whileTap={{ scale: 0.95 }}
              onClick={() => handleShapeAnswer('angular')}
              disabled={!isGameActive}
            >
              Angular
              <ChevronRight size={20} />
            </motion.button>
          </div>

          {/* Math overlay */}
          <AnimatePresence>
            {mathProblem && (
              <motion.div
                className={`
                  w-full glass-strong rounded-2xl p-5 border
                  ${mathFeedback === 'correct' ? 'border-success' : ''}
                  ${mathFeedback === 'wrong' ? 'border-error' : 'border-warning/30'}
                `}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                <p className="text-center text-2xl font-bold text-warning mb-3">
                  {mathProblem.text}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <motion.button
                    className="py-3 rounded-xl font-bold text-white bg-success/80 hover:bg-success flex items-center justify-center gap-2 cursor-pointer"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleMathAnswer(true)}
                  >
                    <Check size={20} />
                    Verdadero
                  </motion.button>
                  <motion.button
                    className="py-3 rounded-xl font-bold text-white bg-error/80 hover:bg-error flex items-center justify-center gap-2 cursor-pointer"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleMathAnswer(false)}
                  >
                    <X size={20} />
                    Falso
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Score counters */}
          <div className="flex gap-4 text-xs text-text-muted">
            <span>Formas: <span className="text-success font-semibold">{correctShapes}</span></span>
            <span>Matemáticas: <span className="text-success font-semibold">{correctMath}</span></span>
            <span>Errores: <span className="text-error font-semibold">{wrongTotal}</span></span>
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
                <span className="text-text-muted">Formas correctas</span>
                <span className="font-semibold text-success">{correctShapes}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Matemáticas correctas</span>
                <span className="font-semibold text-success">{correctMath}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Errores totales</span>
                <span className="font-semibold text-error">{wrongTotal}</span>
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
