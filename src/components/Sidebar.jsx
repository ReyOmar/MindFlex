import { NavLink, useLocation } from 'react-router-dom';
import { Home, BarChart3, Brain } from 'lucide-react';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { path: '/', label: 'Inicio', Icon: Home },
  { path: '/stats', label: 'Progreso', Icon: BarChart3 },
];

/**
 * Desktop sidebar navigation, hidden on mobile.
 */
export default function Sidebar() {
  const location = useLocation();
  const isGameScreen = location.pathname.startsWith('/game/');
  if (isGameScreen) return null;

  return (
    <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-surface border-r border-border p-6">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="p-2 rounded-xl bg-violet-accent/20">
          <Brain size={28} className="text-violet-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-text-primary tracking-tight">MindFlex</h1>
          <p className="text-xs text-text-dim">Entrenamiento Cerebral</p>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex flex-col gap-2">
        {NAV_ITEMS.map(({ path, label, Icon }) => {
          const isActive = location.pathname === path;
          return (
            <NavLink
              key={path}
              to={path}
              className="relative"
            >
              <motion.div
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors duration-200 ${
                  isActive
                    ? 'bg-violet-accent/15 text-violet-accent'
                    : 'text-text-muted hover:text-text-primary hover:bg-elevated'
                }`}
                whileHover={{ x: 4 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              >
                <Icon size={20} />
                <span className="font-medium">{label}</span>
              </motion.div>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-6 border-t border-border">
        <p className="text-xs text-text-dim text-center">
          MindFlex v1.0
        </p>
      </div>
    </aside>
  );
}
