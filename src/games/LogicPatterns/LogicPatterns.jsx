import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, RotateCcw, Trophy, HelpCircle, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLogicGame } from './useLogicGame';
import { useGameSession } from '../../hooks/useGameSession';
import { getGameMeta } from '../../data/gamesMeta';
import Modal from '../../components/Modal';
import Button from '../../components/Button';

const meta = getGameMeta('logic_patterns');

export default function LogicPatterns() {
  const navigate = useNavigate();
  const { phase, result, startGame: startSession, endGame, restart } = useGameSession('logic_patterns');

  const onGameEnd = useCallback((finalScore, levelReached) => {
    endGame(finalScore, levelReached);
  }, [endGame]);

  const {
    pattern,
    level,
    round,
    score,
    consecutiveErrors,
    streak,
    feedback,
    selectedOption,
    isGameActive,
    startGame: startLogic,
    handleAnswer,
    maxRounds,
  } = useLogicGame(onGameEnd);

  const handleStart = () => {
    startSession();
    startLogic();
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
      {phase === 'playing' && pattern && (
        <div className="flex flex-col items-center gap-6 w-full max-w-md relative z-10">
          {/* Top info */}
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="glass rounded-xl px-4 py-2">
                <p className="text-xs text-text-muted">Nivel</p>
                <p className="font-bold text-lg" style={{ color: meta.color }}>{level}</p>
              </div>
              <div className="glass rounded-xl px-4 py-2">
                <p className="text-xs text-text-muted">Ronda</p>
                <p className="font-bold text-lg text-text-primary">{round}/{maxRounds}</p>
              </div>
            </div>
            <div className="glass rounded-xl px-4 py-2 text-right">
              <p className="text-xs text-text-muted">Puntos</p>
              <p className="font-bold text-lg" style={{ color: meta.color }}>{score}</p>
            </div>
          </div>

          {/* Streak & errors */}
          <div className="flex gap-4 text-sm">
            {streak > 0 && (
              <span className="text-success">🔥 Racha: {streak}</span>
            )}
            {consecutiveErrors > 0 && (
              <span className="text-error">⚠ Errores consecutivos: {consecutiveErrors}/2</span>
            )}
          </div>

          {/* Pattern display */}
          <motion.div
            className="glass rounded-2xl p-6 w-full"
            key={`${round}-${level}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-xs text-text-muted mb-4 text-center">Completa la secuencia:</p>

            <div className="flex items-center justify-center gap-3 flex-wrap">
              {pattern.sequence.map((item, i) => (
                <motion.div
                  key={i}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-elevated flex items-center justify-center text-xl sm:text-2xl font-bold border border-border"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  {item}
                </motion.div>
              ))}
              {/* Missing slot */}
              <motion.div
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center text-2xl font-bold border-2 border-dashed"
                style={{ borderColor: meta.color }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: pattern.sequence.length * 0.1 }}
              >
                <HelpCircle size={24} style={{ color: meta.color }} className="animate-pulse-glow" />
              </motion.div>
            </div>
          </motion.div>

          {/* Status feedback */}
          <motion.p
            className={`text-sm font-medium h-6 ${
              feedback === 'correct' ? 'text-success' :
              feedback === 'wrong' ? 'text-error' : 'text-text-muted'
            }`}
            key={feedback}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {feedback === 'correct' ? '¡Correcto! 🎉' :
             feedback === 'wrong' ? '¡Incorrecto! 😢' :
             'Elige la respuesta correcta:'}
          </motion.p>

          {/* Option buttons */}
          <div className="grid grid-cols-2 gap-3 w-full">
            {pattern.options.map((option, i) => {
              const isSelected = selectedOption === option;
              const isCorrectAnswer = option === pattern.answer;
              let btnStyle = {};

              if (feedback && isSelected && !isCorrectAnswer) {
                btnStyle = { backgroundColor: '#ef444480', borderColor: '#ef4444' };
              } else if (feedback && isCorrectAnswer) {
                btnStyle = { backgroundColor: '#22c55e80', borderColor: '#22c55e' };
              }

              return (
                <motion.button
                  key={i}
                  className={`
                    py-4 rounded-xl font-bold text-lg cursor-pointer
                    bg-elevated border border-border hover:border-pink-accent/50
                    transition-colors duration-150
                    ${feedback ? 'pointer-events-none' : ''}
                  `}
                  style={btnStyle}
                  whileHover={feedback ? {} : { scale: 1.03 }}
                  whileTap={feedback ? {} : { scale: 0.97 }}
                  onClick={() => handleAnswer(option)}
                  disabled={!!feedback || !isGameActive}
                >
                  {option}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* Results Modal */}
      <Modal isOpen={phase === 'results'} onClose={() => navigate('/')} title="¡Juego Terminado!" showClose={false}>
        {result && (
          <div className="text-center space-y-5">
            <motion.div className="animate-count-up">
              <p className="text-6xl font-extrabold" style={{ color: meta.color }}>{result.score}</p>
              <p className="text-text-muted text-sm mt-1">puntos</p>
            </motion.div>

            <div className="glass rounded-xl p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Nivel alcanzado</span>
                <span className="font-semibold">{result.levelReached}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Rondas jugadas</span>
                <span className="font-semibold">{round}</span>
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
