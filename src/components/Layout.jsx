import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import BottomNav from './BottomNav';
import Sidebar from './Sidebar';

/**
 * App shell: sidebar (desktop) + bottom nav (mobile) + animated page content.
 */
export default function Layout() {
  const location = useLocation();
  const isGameScreen = location.pathname.startsWith('/game/');

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main content area */}
      <main
        className={`flex-1 ${
          isGameScreen ? '' : 'pb-20 lg:pb-0'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.15 }}
            className="min-h-screen"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile bottom nav */}
      <BottomNav />
    </div>
  );
}
