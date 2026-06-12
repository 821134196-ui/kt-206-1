import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppLayout } from '@/components/Layout/AppLayout';
import SimulatorPage from '@/pages/SimulatorPage';
import TemplatesPage from '@/pages/TemplatesPage';
import ConflictPage from '@/pages/ConflictPage';
import QuizPage from '@/pages/QuizPage';

export default function App() {
  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/" element={<SimulatorPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/conflict" element={<ConflictPage />} />
          <Route path="/quiz" element={<QuizPage />} />
        </Routes>
      </AppLayout>
    </Router>
  );
}
