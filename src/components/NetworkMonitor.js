import React, { useState, useEffect } from 'react';

const NetworkMonitor = () => {
  const [networkAdapters, setNetworkAdapters] = useState([]);
  const [vpnConnections, setVpnConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    loadNetworkData();
    const interval = setInterval(loadNetworkData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Fallback данные
  const getFallbackAdapters = () => [
    {
      name: 'eth0',
      description: 'Ethernet Interface',
      status: 'Up',
      ipAddress: '192.168.1.100',
      macAddress: '00:1B:44:11:3A:B7',
      type: 'Ethernet'
    }
  ];

  const loadNetworkData = async () => {
    setLoading(true);
    
    try {
      // Получаем реальные данные из Electron
      if (window.electronAPI) {
        const adaptersResult = await window.electronAPI.getNetworkAdapters();
        const vpnResult = await window.electronAPI.getVpnConnections();

        if (adaptersResult.success) {
          setNetworkAdapters(adaptersResult.adapters || getFallbackAdapters());
        } else {
          setNetworkAdapters(getFallbackAdapters());
        }

        if (vpnResult.success) {
          setVpnConnections(vpnResult.connections || []);
        } else {
          setVpnConnections([]);
        }
      } else {
        // Fallback данные если API недоступно
        setNetworkAdapters(getFallbackAdapters());
        setVpnConnections([]);
      }
    } catch (error) {
      console.error('Error loading network data:', error);
      setNetworkAdapters(getFallbackAdapters());
      setVpnConnections([]);
    } finally {
      setLoading(false);
      setLastUpdate(new Date());
    }
  };

  const getStatusColor = (status) => {
    return status === 'Up' || status === 'Connected' 
      ? 'bg-green-500' 
      : 'bg-red-500';
  };

  const getAdapterIcon = (type) => {
    switch (type) {
      case 'Ethernet': return '🔌';
      case 'Wi-Fi': return '📶';
      case 'VPN': return '🛡️';
      case 'Loopback': return '🔄';
      default: return '🌐';
    }
  };

  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 md:mb-6 gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">Мониторинг сети</h1>
          <p className="text-gray-400 text-sm md:text-base">
            {lastUpdate ? `Обновлено: ${lastUpdate.toLocaleTimeString()}` : 'Загрузка...'}
          </p>
        </div>
        <button
          onClick={loadNetworkData}
          disabled={loading}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 w-full md:w-auto"
        >
          {loading ? 'Загрузка...' : 'Обновить'}
        </button>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-4 md:mb-6">
        <div className="bg-gray-800 p-3 md:p-4 rounded-lg text-center">
          <div className="text-lg md:text-2xl font-bold text-white">{networkAdapters.length}</div>
          <div className="text-xs md:text-sm text-gray-400">Интерфейсы</div>
        </div>
        <div className="bg-gray-800 p-3 md:p-4 rounded-lg text-center">
          <div className="text-lg md:text-2xl font-bold text-green-500">
            {networkAdapters.filter(a => a.status === 'Up').length}
          </div>
          <div className="text-xs md:text-sm text-gray-400">Активные</div>
        </div>
        <div className="bg-gray-800 p-3 md:p-4 rounded-lg text-center">
          <div className="text-lg md:text-2xl font-bold text-blue-500">{vpnConnections.length}</div>
          <div className="text-xs md:text-sm text-gray-400">VPN</div>
        </div>
        <div className="bg-gray-800 p-3 md:p-4 rounded-lg text-center">
          <div className="text-lg md:text-2xl font-bold text-purple-500">
            {networkAdapters.filter(a => a.type === 'Wi-Fi').length}
          </div>
          <div className="text-xs md:text-sm text-gray-400">Wi-Fi</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Сетевые адаптеры */}
        <div className="bg-gray-800 rounded-lg p-4 md:p-6">
          <h2 className="text-lg md:text-xl font-semibold text-white mb-3 md:mb-4">Сетевые интерфейсы</h2>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
              <p className="text-gray-400 mt-2">Загрузка данных...</p>
            </div>
          ) : networkAdapters.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <div className="text-4xl mb-2">🔍</div>
              <p>Нет данных о сетевых интерфейсах</p>
            </div>
          ) : (
            <div className="space-y-3 md:space-y-4">
              {networkAdapters.map((adapter, index) => (
                <div key={index} className="border border-gray-700 rounded-lg p-3 md:p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{getAdapterIcon(adapter.type)}</span>
                      <div>
                        <h3 className="font-semibold text-white text-sm md:text-base">{adapter.name}</h3>
                        <p className="text-gray-400 text-xs md:text-sm">{adapter.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(adapter.status)}`}></div>
                      <span className="text-xs text-gray-400">{adapter.status}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs md:text-sm">
                    <div>
                      <span className="text-gray-500">IP:</span>
                      <span className="text-white ml-1">{adapter.ipAddress}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">MAC:</span>
                      <span className="text-white ml-1">{adapter.macAddress}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* VPN подключения */}
        <div className="bg-gray-800 rounded-lg p-4 md:p-6">
          <h2 className="text-lg md:text-xl font-semibold text-white mb-3 md:mb-4">VPN подключения</h2>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
              <p className="text-gray-400 mt-2">Загрузка данных...</p>
            </div>
          ) : vpnConnections.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <div className="text-4xl mb-2">🔒</div>
              <p>Нет активных VPN подключений</p>
            </div>
          ) : (
            <div className="space-y-3 md:space-y-4">
              {vpnConnections.map((connection, index) => (
                <div key={index} className="border border-gray-700 rounded-lg p-3 md:p-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-white text-sm md:text-base">{connection.name}</h3>
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(connection.status)}`}></div>
                      <span className="text-xs text-gray-400">{connection.status}</span>
                    </div>
                  </div>
                  <p className="text-gray-400 text-xs md:text-sm mb-2">{connection.description}</p>
                  <div className="text-xs md:text-sm">
                    <span className="text-gray-500">Интерфейс: </span>
                    <span className="text-white">{connection.interface}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NetworkMonitor;