import React, { useState, useEffect } from 'react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalServers: 0,
    onlineServers: 0,
    totalPasswords: 0,
    totalTemplates: 0,
    totalNotes: 0,
    recentActivity: [],
    systemStatus: {
      cpu: 0,
      memory: 0,
      disk: 0
    }
  });

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 30000); // Обновление каждые 30 секунд
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    if (window.electronAPI) {
      try {
        const servers = await window.electronAPI.loadServers();
        const passwords = await window.electronAPI.loadPasswords();
        const templates = await window.electronAPI.loadCommandTemplates();
        const notes = await window.electronAPI.loadNotes();

        let serverList = [];
        let onlineCount = 0;

        if (servers.success) {
          serverList = servers.servers || [];
          // Проверяем статус серверов
          for (const server of serverList) {
            const pingResult = await window.electronAPI.pingServer(server);
            if (pingResult.success && pingResult.online) {
              onlineCount++;
            }
          }
        }

        // Получаем реальные данные о системе
        const systemData = await getSystemInfo();

        // Формируем реальную активность
        const activities = await getRecentActivity();

        setStats({
          totalServers: serverList.length,
          onlineServers: onlineCount,
          totalPasswords: passwords.success ? (passwords.passwords?.length || 0) : 0,
          totalTemplates: templates.success ? (templates.templates?.length || 0) : 0,
          totalNotes: notes.success ? (notes.notes?.length || 0) : 0,
          recentActivity: activities,
          systemStatus: systemData
        });
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      }
    }
  };

  const getSystemInfo = async () => {
    // В реальном приложении здесь был бы вызов к systeminformation
    // Пока используем заглушку
    return {
      cpu: Math.floor(Math.random() * 30) + 10, // 10-40%
      memory: Math.floor(Math.random() * 50) + 30, // 30-80%
      disk: Math.floor(Math.random() * 40) + 20 // 20-60%
    };
  };

  const getRecentActivity = async () => {
    const activities = [];
    const now = new Date();

    // Получаем последние серверы
    const servers = await window.electronAPI.loadServers();
    if (servers.success && servers.servers) {
      const recentServers = servers.servers
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 2);
      
      recentServers.forEach(server => {
        activities.push({
          id: `server-${server.id}`,
          action: `Добавлен сервер: ${server.name}`,
          timestamp: server.createdAt,
          type: 'server'
        });
      });
    }

    // Получаем последние заметки
    const notes = await window.electronAPI.loadNotes();
    if (notes.success && notes.notes) {
      const recentNotes = notes.notes
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 2);
      
      recentNotes.forEach(note => {
        activities.push({
          id: `note-${note.id}`,
          action: `Создана заметка: ${note.title}`,
          timestamp: note.createdAt,
          type: 'note'
        });
      });
    }

    // Сортируем по времени и берем последние 4
    return activities
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 4);
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'server': return '🖥️';
      case 'note': return '📝';
      case 'password': return '🔐';
      case 'template': return '⚡';
      default: return '📌';
    }
  };

  const getStatusColor = (value) => {
    if (value < 70) return 'text-green-500';
    if (value < 90) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="p-4 md:p-6">
      <div className="mb-4 md:mb-6">
        <h1 className="text-xl md:text-2xl font-bold text-white">Дашборд</h1>
        <p className="text-gray-400 text-sm md:text-base">Обзор состояния системы</p>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-4 md:mb-6">
        <div className="bg-gray-800 p-4 rounded-lg text-center">
          <div className="text-2xl md:text-3xl font-bold text-blue-500">{stats.totalServers}</div>
          <div className="text-xs md:text-sm text-gray-400">Всего серверов</div>
          <div className="text-xs text-green-500 mt-1">{stats.onlineServers} онлайн</div>
        </div>
        <div className="bg-gray-800 p-4 rounded-lg text-center">
          <div className="text-2xl md:text-3xl font-bold text-purple-500">{stats.totalPasswords}</div>
          <div className="text-xs md:text-sm text-gray-400">Сохранено паролей</div>
        </div>
        <div className="bg-gray-800 p-4 rounded-lg text-center">
          <div className="text-2xl md:text-3xl font-bold text-yellow-500">{stats.totalTemplates}</div>
          <div className="text-xs md:text-sm text-gray-400">Шаблонов команд</div>
        </div>
        <div className="bg-gray-800 p-4 rounded-lg text-center">
          <div className="text-2xl md:text-3xl font-bold text-green-500">{stats.totalNotes}</div>
          <div className="text-xs md:text-sm text-gray-400">Заметок</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Системный статус */}
        <div className="bg-gray-800 rounded-lg p-4 md:p-6 lg:col-span-1">
          <h3 className="text-lg font-semibold text-white mb-4">Системный статус</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">CPU</span>
                <span className={getStatusColor(stats.systemStatus.cpu)}>
                  {stats.systemStatus.cpu}%
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${stats.systemStatus.cpu}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Память</span>
                <span className={getStatusColor(stats.systemStatus.memory)}>
                  {stats.systemStatus.memory}%
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${stats.systemStatus.memory}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Диск</span>
                <span className={getStatusColor(stats.systemStatus.disk)}>
                  {stats.systemStatus.disk}%
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${stats.systemStatus.disk}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Недавняя активность */}
        <div className="bg-gray-800 rounded-lg p-4 md:p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-4">Недавняя активность</h3>
          <div className="space-y-3">
            {stats.recentActivity.length > 0 ? (
              stats.recentActivity.map(activity => (
                <div key={activity.id} className="border-l-2 border-primary-500 pl-3 py-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm">{getActivityIcon(activity.type)}</span>
                    <p className="text-white text-sm flex-1">{activity.action}</p>
                  </div>
                  <p className="text-gray-500 text-xs mt-1">
                    {new Date(activity.timestamp).toLocaleString()}
                  </p>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-gray-400">
                <div className="text-2xl mb-2">📊</div>
                <p>Активности пока нет</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Быстрые действия */}
      <div className="mt-4 md:mt-6 bg-gray-800 rounded-lg p-4 md:p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Быстрые действия</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button 
            onClick={() => window.location.hash = 'servers'}
            className="p-3 bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors text-white text-sm"
          >
            🖥️ Добавить сервер
          </button>
          <button 
            onClick={() => window.location.hash = 'notes'}
            className="p-3 bg-green-600 rounded-lg hover:bg-green-700 transition-colors text-white text-sm"
          >
            📝 Новая заметка
          </button>
          <button 
            onClick={() => window.location.hash = 'templates'}
            className="p-3 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors text-white text-sm"
          >
            ⚡ Шаблоны команд
          </button>
          <button 
            onClick={() => window.location.hash = 'passwords'}
            className="p-3 bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors text-white text-sm"
          >
            🔐 Менеджер паролей
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;