import React, { useState } from 'react';
import { useLms } from './context/LmsContext';
import { Login } from './components/pages/Login';
import { Dashboard } from './components/pages/Dashboard';
import { Maintenance } from './components/pages/Maintenance';
import { Transactions } from './components/pages/Transactions';
import { Reports } from './components/pages/Reports';
import {
  Sun,
  Moon,
  LogOut,
  LayoutDashboard,
  Wrench,
  BookOpen,
  FileSpreadsheet,
  Menu,
} from 'lucide-react';

const App: React.FC = () => {
  const { currentUser, activeTab, navigate, logout, theme, toggleTheme } = useLms();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (!currentUser) {
    return <Login />;
  }

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return { title: 'Dashboard', subtitle: 'Overview of catalog stocks, members, and pending tasks.' };
      case 'maintenance':
        return { title: 'Maintenance Portal', subtitle: 'Manage library membership records, catalog books/movies, and login profiles.' };
      case 'transactions':
        return { title: 'Lending Operations', subtitle: 'Check inventory availability, issue books/movies, log returns, and clear dues.' };
      case 'reports':
        return { title: 'Reports Ledger', subtitle: 'Analytical reports of catalog lists, overdue issues, and reservation logs.' };
      default:
        return { title: 'LMS Platform', subtitle: 'Library Management System' };
    }
  };

  const pageInfo = getPageTitle();

  return (
    <div className="app-container">
      {/* Sidebar navigation */}
      <aside className={`sidebar ${mobileSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <BookOpen size={20} />
          </div>
          <span className="sidebar-title">AURA LIBRARY</span>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => {
              navigate('dashboard');
              setMobileSidebarOpen(false);
            }}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </button>

          <button
            className={`nav-item ${activeTab === 'transactions' ? 'active' : ''}`}
            onClick={() => {
              navigate('transactions');
              setMobileSidebarOpen(false);
            }}
          >
            <BookOpen size={18} />
            Operations Desk
          </button>

          <button
            className={`nav-item ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => {
              navigate('reports');
              setMobileSidebarOpen(false);
            }}
          >
            <FileSpreadsheet size={18} />
            Reports Center
          </button>

          {/* Maintenance tab strictly hidden for standard users */}
          {currentUser.is_admin && (
            <button
              className={`nav-item ${activeTab === 'maintenance' ? 'active' : ''}`}
              onClick={() => {
                navigate('maintenance');
                setMobileSidebarOpen(false);
              }}
            >
              <Wrench size={18} />
              Maintenance Hub
            </button>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar">
              {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="user-info">
              <div className="user-name">{currentUser.name}</div>
              <div className="user-role">{currentUser.is_admin ? 'Administrator' : 'Standard Borrower'}</div>
            </div>
          </div>

          <button
            className="btn btn-secondary btn-sm"
            style={{ width: '100%', gap: '0.5rem', justifyContent: 'center', borderColor: 'var(--danger-light)', color: 'var(--danger)' }}
            onClick={logout}
          >
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </aside>

      {/* Main content wrapper */}
      <div className="main-wrapper">
        <header className="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Hamburger for mobile screens */}
            <button
              className="btn btn-secondary btn-icon-only"
              style={{ display: 'none' }}
              className-media-query="mobile-only" /* Styled inside media query, here to trigger toggle */
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            >
              <Menu size={20} />
            </button>
            
            <div className="header-title-section">
              <h2 className="header-title">{pageInfo.title}</h2>
              <span className="header-subtitle">{pageInfo.subtitle}</span>
            </div>
          </div>

          <div className="header-actions">
            {/* Dark/Light mode toggle */}
            <button
              className="btn btn-secondary btn-icon-only"
              onClick={toggleTheme}
              title="Toggle color theme"
              style={{ borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {theme === 'dark' ? <Sun size={20} style={{ color: 'var(--warning)' }} /> : <Moon size={20} />}
            </button>

            <span className={`badge badge-${currentUser.is_admin ? 'warning' : 'success'}`}>
              {currentUser.is_admin ? 'Admin Hub' : 'Member Lounge'}
            </span>
          </div>
        </header>

        <main className="main-content">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'transactions' && <Transactions />}
          {activeTab === 'reports' && <Reports />}
          {activeTab === 'maintenance' && currentUser.is_admin && <Maintenance />}
        </main>
      </div>
    </div>
  );
};

export default App;
