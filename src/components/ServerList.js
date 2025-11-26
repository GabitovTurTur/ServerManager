import React, { useState, useEffect } from 'react';

const ServerList = () => {
  const [servers, setServers] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState('all');
  const [newServer, setNewServer] = useState({
    name: '',
    ip: '',
    port: '22',
    username: 'root',
    password: '',
    webPort: '51821',
    sshKey: '',
    tags: [],
    status: 'unknown'
  });

  useEffect(() => {
    loadServers();
  }, []);

  const loadServers = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.loadServers();
      if (result.success) {
        // Добавляем статус для каждого сервера
        const serversWithStatus = result.servers.map(server => ({
          ...server,
          status: server.status || 'unknown'
        }));
        setServers(serversWithStatus);
      }
    }
  };

  const saveServers = async (serversList) => {
    if (window.electronAPI) {
      await window.electronAPI.saveServers(serversList);
    }
  };

  const addServer = async () => {
    if (!newServer.name || !newServer.ip) {
      alert('Заполните название и IP адрес');
      return;
    }

    const server = {
      ...newServer,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };

    const updatedServers = [...servers, server];
    setServers(updatedServers);
    await saveServers(updatedServers);
    setShowAddForm(false);
    setNewServer({
      name: '',
      ip: '',
      port: '22',
      username: 'root',
      password: '',
      webPort: '51821',
      sshKey: '',
      tags: [],
      status: 'unknown'
    });
  };

  const deleteServer = async (serverId) => {
    if (confirm('Удалить сервер?')) {
      const updatedServers = servers.filter(s => s.id !== serverId);
      setServers(updatedServers);
      await saveServers(updatedServers);
    }
  };

  const connectSSH = async (server) => {
    if (window.electronAPI) {
      // Логируем действие
      await window.electronAPI.logAction(`SSH подключение к серверу ${server.name} (${server.ip})`);
      await window.electronAPI.connectSSH(server);
    }
  };

  const openWebInterface = async (server) => {
    if (window.electronAPI) {
      await window.electronAPI.logAction(`Открытие веб-интерфейса сервера ${server.name}`);
      await window.electronAPI.openWebInterface(server);
    }
  };

  const checkServerStatus = async (server) => {
    // Простая проверка доступности
    const updatedServers = servers.map(s => 
      s.id === server.id ? { ...s, status: 'checking' } : s
    );
    setServers(updatedServers);

    // Имитация проверки статуса
    setTimeout(() => {
      const randomStatus = Math.random() > 0.5 ? 'online' : 'offline';
      const finalServers = servers.map(s => 
        s.id === server.id ? { ...s, status: randomStatus } : s
      );
      setServers(finalServers);
      saveServers(finalServers);

      // Уведомление если сервер недоступен
      if (randomStatus === 'offline' && window.electronAPI) {
        window.electronAPI.showNotification(
          'Сервер недоступен',
          `Сервер ${server.name} (${server.ip}) не отвечает`
        );
      }
    }, 2000);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'offline': return 'bg-red-500';
      case 'checking': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'online': return 'Доступен';
      case 'offline': return 'Недоступен';
      case 'checking': return 'Проверка...';
      default: return 'Неизвестно';
    }
  };

  const filteredServers = filter === 'all' 
    ? servers 
    : servers.filter(server => server.tags.includes(filter));

  const allTags = [...new Set(servers.flatMap(server => server.tags))];

  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 md:mb-6 gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">Управление серверами</h1>
          <p className="text-gray-400 text-sm md:text-base">Всего серверов: {servers.length}</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors w-full md:w-auto"
        >
          + Добавить сервер
        </button>
      </div>

      {/* Фильтр по тегам */}
      {allTags.length > 0 && (
        <div className="mb-4 md:mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-full text-sm ${
                filter === 'all' 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Все
            </button>
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setFilter(tag)}
                className={`px-3 py-1 rounded-full text-sm ${
                  filter === tag 
                    ? 'bg-primary-600 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {showAddForm && (
        <div className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-lg mb-4 md:mb-6 border border-gray-700">
          <h3 className="text-lg font-semibold mb-4 text-white">Добавить сервер</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Название *
              </label>
              <input
                type="text"
                value={newServer.name}
                onChange={(e) => setNewServer({...newServer, name: e.target.value})}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Мой сервер"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                IP адрес *
              </label>
              <input
                type="text"
                value={newServer.ip}
                onChange={(e) => setNewServer({...newServer, ip: e.target.value})}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="192.168.1.100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Теги (через запятую)
              </label>
              <input
                type="text"
                value={newServer.tags.join(', ')}
                onChange={(e) => setNewServer({...newServer, tags: e.target.value.split(',').map(tag => tag.trim()).filter(Boolean)})}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="production, web, database"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                SSH порт
              </label>
              <input
                type="number"
                value={newServer.port}
                onChange={(e) => setNewServer({...newServer, port: e.target.value})}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="22"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Веб-порт
              </label>
              <input
                type="number"
                value={newServer.webPort}
                onChange={(e) => setNewServer({...newServer, webPort: e.target.value})}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="51821"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Имя пользователя
              </label>
              <input
                type="text"
                value={newServer.username}
                onChange={(e) => setNewServer({...newServer, username: e.target.value})}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="root"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Пароль
              </label>
              <input
                type="password"
                value={newServer.password}
                onChange={(e) => setNewServer({...newServer, password: e.target.value})}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Пароль"
              />
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-end space-y-2 md:space-y-0 md:space-x-3 mt-4">
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors w-full md:w-auto"
            >
              Отмена
            </button>
            <button
              onClick={addServer}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors w-full md:w-auto"
            >
              Сохранить
            </button>
          </div>
        </div>
      )}

      {servers.length === 0 ? (
        <div className="text-center py-8 md:py-12">
          <div className="text-gray-400 text-4xl md:text-6xl mb-4">🖥️</div>
          <h3 className="text-lg font-medium text-white">Нет серверов</h3>
          <p className="text-gray-400 mt-1">Добавьте ваш первый сервер</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {filteredServers.map(server => (
            <div key={server.id} className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-lg border border-gray-700">
              <div className="flex justify-between items-start mb-3 md:mb-4">
                <div>
                  <h3 className="font-semibold text-white text-base md:text-lg">{server.name}</h3>
                  <p className="text-gray-400 text-sm">{server.ip}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${getStatusColor(server.status)}`}></div>
                  <span className="text-xs text-gray-400">{getStatusText(server.status)}</span>
                </div>
              </div>

              {/* Теги сервера */}
              {server.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3 md:mb-4">
                  {server.tags.map(tag => (
                    <span key={tag} className="px-2 py-1 bg-primary-500 text-white rounded text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="space-y-2 text-sm text-gray-300 mb-4">
                <div className="flex justify-between">
                  <span>SSH порт:</span>
                  <span className="text-white">{server.port}</span>
                </div>
                <div className="flex justify-between">
                  <span>Веб-порт:</span>
                  <span className="text-white">{server.webPort}</span>
                </div>
                <div className="flex justify-between">
                  <span>Пользователь:</span>
                  <span className="text-white">{server.username}</span>
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => checkServerStatus(server)}
                  className="flex-1 px-2 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
                >
                  Проверить
                </button>
                <button
                  onClick={() => connectSSH(server)}
                  className="flex-1 px-2 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm"
                >
                  SSH
                </button>
                <button
                  onClick={() => openWebInterface(server)}
                  className="flex-1 px-2 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors text-sm"
                >
                  Веб
                </button>
              </div>

              <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-700">
                <button
                  onClick={() => deleteServer(server.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors text-sm"
                >
                  Удалить
                </button>
                <span className="text-xs text-gray-500">
                  {new Date(server.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ServerList;