import { useState } from 'react';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import ManualControl from './pages/ManualControl';
import Scheduler from './pages/Scheduler';
import History from './pages/History';
import Sidebar from './components/Sidebar';

type Page = 'landing' | 'dashboard' | 'control' | 'scheduler' | 'history';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage onGetStarted={() => setCurrentPage('dashboard')} />;
      case 'dashboard':
        return <Dashboard />;
      case 'control':
        return <ManualControl />;
      case 'scheduler':
        return <Scheduler />;
      case 'history':
        return <History />;
      default:
        return <Dashboard />;
    }
  };

  if (currentPage === 'landing') {
    return <LandingPage onGetStarted={() => setCurrentPage('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-[#E8F5BD]">
      <Sidebar currentPage={currentPage} onNavigate={(page) => setCurrentPage(page as Page)} />
      <div className="lg:pl-64 min-h-screen">
        <main className="p-4 lg:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}