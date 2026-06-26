import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { Moon, Sun, LayoutDashboard, ListChecks, ClipboardList, User } from 'lucide-react';
import Dashboard from './components/Dashboard';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';

export default function App() {
  const [darkMode, setDarkMode]         = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activePage, setActivePage]     = useState('dashboard');

  useEffect(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved === 'true') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('darkMode', next ? 'true' : 'false');
    document.documentElement.classList.toggle('dark', next);
  };

  const handleRefresh = () => setRefreshTrigger(p => p + 1);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className="app-shell">

      {/* ── Sidebar ── */}
      <aside className="sidebar">

        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <ClipboardList size={18} color="#fff" />
          </div>
          <div>
            <div className="sidebar-logo-title">Student Project Portal</div>
            <div className="sidebar-logo-sub">Mini Task Management</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          <div className="nav-label">Main Menu</div>
          <button
            className={`nav-item${activePage === 'dashboard' ? ' active' : ''}`}
            onClick={() => setActivePage('dashboard')}
          >
            <LayoutDashboard size={16} />
            Dashboard
          </button>
          <button
            className={`nav-item${activePage === 'tasks' ? ' active' : ''}`}
            onClick={() => setActivePage('tasks')}
          >
            <ListChecks size={16} />
            Tasks
          </button>
        </nav>

        {/* User */}
        <div className="sidebar-user">
          <div className="sidebar-user-inner">
            <div className="user-avatar">
              <User size={14} color="#fff" />
            </div>
            <div>
              <div className="user-name">Student</div>
              <div className="user-email">student@example.com</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="main-content">

        {/* Top bar */}
        <header className="top-bar">
          <div>
            <div className="top-bar-title">
              {activePage === 'dashboard' ? 'Dashboard Overview' : 'Tasks'}
            </div>
            <div className="top-bar-date">{today}</div>
          </div>
          <button className="theme-btn" onClick={toggleDarkMode} aria-label="Toggle dark mode">
            {darkMode ? <Sun size={16} color="#facc15" /> : <Moon size={16} />}
          </button>
        </header>

        {/* Content */}
        <main className="page-scroll">
          <Dashboard refreshTrigger={refreshTrigger} />
          <TaskForm onTaskCreated={handleRefresh} />
          <TaskList refreshTrigger={refreshTrigger} onTaskChanged={handleRefresh} />
        </main>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{ style: { borderRadius: '12px', fontSize: '13px', fontWeight: '500' } }}
      />
    </div>
  );
}
