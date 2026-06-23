import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useThemeStore } from './stores/themeStore';
import { useMobileStore } from './stores/mobileStore';
import Layout from './components/Layout';
import Calculator from './pages/Calculator';
import Scientific from './pages/Scientific';
import History from './pages/History';
import Converters from './pages/Converters';
import Programmer from './pages/Programmer';
import MathArena from './pages/MathArena';
import AIAssistant from './pages/AIAssistant';
import Settings from './pages/Settings';
import OCRScanner from './pages/OCRScanner';
import ComplexNumbers from './pages/ComplexNumbers';
import Matrices from './pages/Matrices';
import EquationSolver from './pages/EquationSolver';
import Statistics from './pages/Statistics';
import './index.css';

function App() {
  const { theme, currentTheme } = useThemeStore();
  const { initMobile } = useMobileStore();

  useEffect(() => {
    // Initialize mobile features
    initMobile();
    
    // Apply theme to document
    document.documentElement.classList.remove('light', 'dark', 'theme-blue', 'theme-purple', 'theme-green', 'theme-orange', 'theme-pink');
    document.documentElement.classList.add(theme);
    if (currentTheme !== 'default') {
      document.documentElement.classList.add(`theme-${currentTheme}`);
    }
  }, [theme, currentTheme, initMobile]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/calculator" replace />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/scientific" element={<Scientific />} />
          <Route path="/history" element={<History />} />
          <Route path="/converters" element={<Converters />} />
          <Route path="/programmer" element={<Programmer />} />
          <Route path="/complex" element={<ComplexNumbers />} />
          <Route path="/matrices" element={<Matrices />} />
          <Route path="/equations" element={<EquationSolver />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/arena" element={<MathArena />} />
          <Route path="/ai" element={<AIAssistant />} />
          <Route path="/scan" element={<OCRScanner />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </div>
  );
}

export default App;
