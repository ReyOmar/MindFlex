import {
  Brain,
  Zap,
  Split,
  Puzzle,
} from 'lucide-react';

/**
 * Static metadata for all 4 MindFlex games.
 */
const GAMES_META = [
  {
    id: 'memory_sequence',
    name: 'Memoria de Secuencias',
    shortName: 'Memoria',
    description: 'Repite la secuencia de colores en el orden correcto. ¡Cada nivel es más difícil!',
    instructions: [
      'Observa la secuencia de colores que se ilumina.',
      'Repite la secuencia tocando los paneles en el mismo orden.',
      'Cada ronda agrega un color más a la secuencia.',
      '¡El juego termina cuando fallas!',
    ],
    category: 'Memoria',
    color: '#a855f7',
    colorLight: '#c084fc',
    gradient: 'from-violet-500 to-purple-600',
    path: '/game/memory-sequence',
    Icon: Brain,
  },
  {
    id: 'stroop_reaction',
    name: 'Reacción Rápida',
    shortName: 'Velocidad',
    description: 'Identifica el color de la tinta, no la palabra. ¡Velocidad y precisión!',
    instructions: [
      'Aparecerá una palabra de un color escrita en otro color.',
      'Toca el botón que corresponda al COLOR DE LA TINTA, no al significado.',
      'Tienes 60 segundos para conseguir la mayor puntuación.',
      'Respuestas rápidas otorgan bonus extra.',
    ],
    category: 'Velocidad',
    color: '#22d3ee',
    colorLight: '#67e8f9',
    gradient: 'from-cyan-400 to-cyan-600',
    path: '/game/stroop-reaction',
    Icon: Zap,
  },
  {
    id: 'dual_task',
    name: 'Multitarea',
    shortName: 'Atención',
    description: 'Clasifica formas mientras resuelves operaciones matemáticas. ¡Pon a prueba tu atención dividida!',
    instructions: [
      'Clasifica las formas: toca ◀ si es REDONDA, toca ▶ si es ANGULAR.',
      'Periódicamente aparecerá una operación matemática.',
      'Indica si la operación es VERDADERA ✓ o FALSA ✗.',
      '¡No pierdas el ritmo! Tienes 90 segundos.',
    ],
    category: 'Atención',
    color: '#a3e635',
    colorLight: '#bef264',
    gradient: 'from-lime-400 to-green-500',
    path: '/game/dual-task',
    Icon: Split,
  },
  {
    id: 'logic_patterns',
    name: 'Patrones Lógicos',
    shortName: 'Lógica',
    description: 'Encuentra el elemento que completa el patrón. ¡Razonamiento puro!',
    instructions: [
      'Se muestra una secuencia con un elemento faltante "?".',
      'Analiza el patrón y elige la opción correcta entre las 4 disponibles.',
      'La dificultad aumenta con cada respuesta correcta.',
      '2 errores consecutivos terminan el juego.',
    ],
    category: 'Lógica',
    color: '#f472b6',
    colorLight: '#f9a8d4',
    gradient: 'from-pink-400 to-pink-600',
    path: '/game/logic-patterns',
    Icon: Puzzle,
  },
];

export default GAMES_META;

export function getGameMeta(gameId) {
  return GAMES_META.find((g) => g.id === gameId);
}
