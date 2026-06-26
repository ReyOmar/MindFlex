import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Stats from './pages/Stats';
import MemorySequence from './games/MemorySequence/MemorySequence';
import StroopReaction from './games/StroopReaction/StroopReaction';
import DualTask from './games/DualTask/DualTask';
import LogicPatterns from './games/LogicPatterns/LogicPatterns';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/game/memory-sequence" element={<MemorySequence />} />
          <Route path="/game/stroop-reaction" element={<StroopReaction />} />
          <Route path="/game/dual-task" element={<DualTask />} />
          <Route path="/game/logic-patterns" element={<LogicPatterns />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
