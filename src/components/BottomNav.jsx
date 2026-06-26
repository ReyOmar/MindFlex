import { NavLink, useLocation } from 'react-router-dom';
import { Home, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { path: '/', label: 'Inicio', Icon: Home },
  { path: '/stats', label: 'Progreso', Icon: BarChart3 },
];

/**
 * Mobile bottom navigation bar with active indicator.
 * Hidden on desktop (replaced by sidebar).
 */
export default function BottomNav() {
  const location = useLocation();

  // Hide nav during gameplay
  const isGameScreen = location.pathname.startsWith('/game/');
  if (isGameScreen) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 glass-strong border-t border-border lg:hidden">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {NAV_ITEMS.map(({ path, label, Icon }) => {
          const isActive = location.pathname === path;
          return (
            <NavLink
              key={path}
              to={path}
              className="flex flex-col items-center gap-1 relative px-6 py-2"
            >
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-violet-accent"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon
                size={22}
                className={`transition-colors duration-200 ${
                  isActive ? 'text-violet-accent' : 'text-text-dim'
                }`}
              />
              <span
                className={`text-[11px] font-medium transition-colors duration-200 ${
                  isActive ? 'text-violet-accent' : 'text-text-dim'
                }`}
              >
                {label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
