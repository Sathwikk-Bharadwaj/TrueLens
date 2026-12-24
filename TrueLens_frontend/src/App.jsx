import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import ServiceBanner from './components/layout/ServiceBanner';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import AnalyzePage from './pages/AnalyzePage';
import HistoryPage from './pages/HistoryPage';
import AboutPage from './pages/AboutPage';
import { useHealth } from './hooks/useHealth';
import './App.css';

function App() {
  const { health, status, refresh } = useHealth();

  return (
    <div className="app-shell">
      <Navbar status={status} />
      <ServiceBanner status={status} onRetry={refresh} />
      
      <main className="app-main" id="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/analyze" element={<AnalyzePage serviceStatus={status} />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/about" element={<AboutPage health={health} status={status} />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
