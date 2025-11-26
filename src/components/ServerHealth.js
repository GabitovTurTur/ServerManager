import React, { useState, useEffect } from 'react';

const ServerHealth = () => {
  const [servers, setServers] = useState([]);
  const [healthData, setHealthData] = useState({});
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadServers();
  }, []);

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        refreshAllHealth();
      }, 30000);
    }
    return () => clearInterval(interval);
  }, [autoRefresh, servers]);

  const loadServers = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.loadServers();
      if (result.success) {
        setServers(result.servers);
        refreshAllHealth();
      }
    }
  };

  const refreshAllHealth = async () => {
    setLoading(true);
    const newHealthData = {};
    
    for (const server of servers) {
      if (window.electronAPI) {
        const result = await window.electronAPI.getServerHealth(server);
        if (result.success) {
          newHealthData[server.id] = result.health;
        } else {
          newHealthData[server.id] = {
            cpu: 0,
            memory: 0,
            disk: 0,
            uptime: 'N/A',
            load: 'N/A',
            online: false,
            error: result.error
          };
        }
      }
    }
    
    setHealthData(newHealthData);
    setLoading(false);
  };

  const getStatusColor = (value, thresholds = [70, 90]) => {
    if (value < thresholds[0]) return 'bg-green-500';
    if (value < thresholds[1]) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getStatusText = (value, thresholds = [70, 90]) => {
    if (value < thresholds[0]) return 'Норма';
    if (value < thresholds[1]) return 'Нагрузка';
    return 'Критично';
  };

  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Health Dashboard</h1>
          <p className="text-gray-400">Мониторинг состояния серверов в реальном времени</p>
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-gray-600 bg-gray-700"
            />
            <span className="text-gray-300 text-sm">Автообновление (30с)</span>
          </label>
          <button
            onClick={refreshAllHealth}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? '🔄' : '📊'}
            {loading ? 'Обновление...' : 'Обновить'}
          </button>
        </div>
      </div>

      {servers.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🏥</div>
          <h3 className="text-lg font-medium text-white">Нет серверов для мониторинга</h3>
          <p className="text-gray-400 mt-1">Добавьте серверы в разделе "Серверы"</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {servers.map(server => {
            const health = healthData[server.id] || {};
            
            return (
              <div key={server.id} className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-blue-500 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-lg text-white">{server.name}</h3>
                    <p className="text-gray-400 text-sm">{server.ip}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${health.online ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className={`text-sm font-medium ${health.online ? 'text-green-400' : 'text-red-400'}`}>
                      {health.online ? 'Online' : 'Offline'}
                    </span>
                  </div>
                </div>

                {health.online ? (
                  <div className="space-y-4">
                    {/* CPU */}
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-400">Процессор</span>
                        <span className="text-white font-medium">
                          {health.cpu?.toFixed(1)}% - {getStatusText(health.cpu)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getStatusColor(health.cpu)}`}
                          style={{ width: `${Math.min(100, health.cpu)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Memory */}
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-400">Память</span>
                        <span className="text-white font-medium">
                          {health.memory?.toFixed(1)}% - {getStatusText(health.memory)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getStatusColor(health.memory)}`}
                          style={{ width: `${Math.min(100, health.memory)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Disk */}
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-400">Диск</span>
                        <span className="text-white font-medium">
                          {health.disk?.toFixed(1)}% - {getStatusText(health.disk)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getStatusColor(health.disk)}`}
                          style={{ width: `${Math.min(100, health.disk)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* System Info */}
                    <div className="grid grid-cols-2 gap-4 text-sm pt-2 border-t border-gray-700">
                      <div>
                        <span className="text-gray-400">Uptime:</span>
                        <div className="text-white font-medium">{health.uptime}</div>
                      </div>
                      <div>
                        <span className="text-gray-400">Load:</span>
                        <div className="text-white font-medium">{health.load}</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-400">
                    <div className="text-2xl mb-2">❌</div>
                    <p>Сервер недоступен</p>
                    {health.error && (
                      <p className="text-xs mt-1 text-red-400">{health.error}</p>
                    )}
                  </div>
                )}

                <div className="text-xs text-gray-500 mt-4 text-center">
                  Обновлено: {health.timestamp ? new Date(health.timestamp).toLocaleTimeString() : 'N/A'}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ServerHealth;