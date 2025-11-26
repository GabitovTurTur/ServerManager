import React, { useState, useEffect } from 'react';
import ServerList from './components/ServerList';
import NetworkMonitor from './components/NetworkMonitor';
import PasswordManager from './components/PasswordManager';
import ServerMonitoring from './components/ServerMonitoring';
import CommandTemplates from './components/CommandTemplates';
import Settings from './components/Settings';
import Dashboard from './components/Dashboard';
import Notes from './components/Notes';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Всегда темная тема
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  // Закрываем сайдбар при изменении размера окна на десктоп
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Вызываем сразу при загрузке

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'servers': return <ServerList />;
      case 'monitoring': return <ServerMonitoring />;
      case 'network': return <NetworkMonitor />;
      case 'templates': return <CommandTemplates />;
      case 'passwords': return <PasswordManager />;
      case 'dashboard': return <Dashboard />;
      case 'settings': return <Settings />;
      case 'notes': return <Notes />;
      default: return <Dashboard />;
    }
  };

  const getTabStyle = (tabName) => {
    return `w-full text-left p-3 rounded-lg transition-all flex items-center space-x-3 text-sm ${
      activeTab === tabName 
        ? 'bg-primary-600 text-white shadow-lg' 
        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
    }`;
  };

  const handleTabClick = (tabName) => {
    setActiveTab(tabName);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 dark:bg-gray-900">
      {/* Мобильное меню */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 bg-gray-800 rounded-lg text-white shadow-lg"
        >
          {isSidebarOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Боковая панель */}
      <div className={`
        fixed md:relative inset-y-0 left-0 z-40
        w-64 bg-gray-800 text-white flex flex-col shadow-2xl
        transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">SM</span>
            </div>
            <div>
              <h1 className="text-xl font-bold">ServerManager</h1>
              <p className="text-gray-400 text-sm">v2.0</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            <li>
              <button onClick={() => handleTabClick('dashboard')} className={getTabStyle('dashboard')}>
                <span className="text-lg">📊</span>
                <span>Дашборд</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleTabClick('servers')} className={getTabStyle('servers')}>
                <span className="text-lg">🖥️</span>
                <span>Серверы</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleTabClick('monitoring')} className={getTabStyle('monitoring')}>
                <span className="text-lg">📊</span>
                <span>Мониторинг</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleTabClick('network')} className={getTabStyle('network')}>
                <span className="text-lg">🌐</span>
                <span>Сеть</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleTabClick('templates')} className={getTabStyle('templates')}>
                <span className="text-lg">⚡</span>
                <span>Команды</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleTabClick('passwords')} className={getTabStyle('passwords')}>
                <span className="text-lg">🔐</span>
                <span>Пароли</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleTabClick('notes')} className={getTabStyle('notes')}>
                <span className="text-lg">📝</span>
                <span>Заметки</span>
              </button>
            </li>
            <li>
              <button onClick={() => handleTabClick('settings')} className={getTabStyle('settings')}>
                <span className="text-lg">⚙️</span>
                <span>Настройки</span>
              </button>
            </li>
          </ul>
        </nav>
        
        <div className="p-4 border-t border-gray-700">
          <div className="text-xs text-gray-400 text-center">
            ServerManager © 2024
          </div>
        </div>
      </div>

      {/* Overlay для мобильных */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Основной контент */}
      <div className="flex-1 overflow-auto md:ml-0">
        <div className="md:hidden p-4 bg-gray-800 border-b border-gray-700">
          <h1 className="text-lg font-bold text-white">
            {activeTab === 'dashboard' && 'Дашборд'}
            {activeTab === 'servers' && 'Серверы'}
            {activeTab === 'monitoring' && 'Мониторинг'}
            {activeTab === 'network' && 'Сеть'}
            {activeTab === 'templates' && 'Шаблоны команд'}
            {activeTab === 'passwords' && 'Менеджер паролей'}
            {activeTab === 'notes' && 'Заметки'}
            {activeTab === 'settings' && 'Настройки'}
          </h1>
        </div>
        {renderContent()}
      </div>
    </div>
  );
};

export default App;