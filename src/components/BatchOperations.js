import React, { useState, useEffect } from 'react';

const BatchOperations = () => {
  const [servers, setServers] = useState([]);
  const [selectedServers, setSelectedServers] = useState([]);
  const [command, setCommand] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [commandHistory, setCommandHistory] = useState([]);

  useEffect(() => {
    loadServers();
    loadCommandHistory();
  }, []);

  const loadServers = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.loadServers();
      if (result.success) {
        setServers(result.servers);
        // По умолчанию выбираем все серверы
        setSelectedServers(result.servers.map(s => s.id));
      }
    }
  };

  const loadCommandHistory = async () => {
    // Загружаем историю команд из localStorage
    const history = localStorage.getItem('batchCommandHistory');
    if (history) {
      setCommandHistory(JSON.parse(history));
    }
  };

  const saveCommandToHistory = (cmd) => {
    const newHistory = [cmd, ...commandHistory.filter(c => c !== cmd)].slice(0, 10);
    setCommandHistory(newHistory);
    localStorage.setItem('batchCommandHistory', JSON.stringify(newHistory));
  };

  const executeBatchCommand = async () => {
    if (!command.trim()) {
      alert('Введите команду для выполнения');
      return;
    }

    if (selectedServers.length === 0) {
      alert('Выберите хотя бы один сервер');
      return;
    }

    setLoading(true);
    setResults([]);

    const selectedServerObjects = servers.filter(s => selectedServers.includes(s.id));
    
    try {
      const result = await window.electronAPI.executeBatchCommand(selectedServerObjects, command);
      
      if (result.success) {
        setResults(result.results);
        saveCommandToHistory(command);
      } else {
        setResults([{ server: 'System', success: false, error: 'Failed to execute batch command' }]);
      }
    } catch (error) {
      setResults([{ server: 'System', success: false, error: error.message }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleServerSelection = (serverId) => {
    setSelectedServers(prev => 
      prev.includes(serverId) 
        ? prev.filter(id => id !== serverId)
        : [...prev, serverId]
    );
  };

  const selectAllServers = () => {
    setSelectedServers(servers.map(s => s.id));
  };

  const deselectAllServers = () => {
    setSelectedServers([]);
  };

  const getSuccessCount = () => results.filter(r => r.success).length;
  const getTotalCount = () => results.length;

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Пакетные операции</h1>
        <p className="text-gray-400">Массовое выполнение команд на нескольких серверах</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Левая колонка - выбор серверов */}
        <div className="lg:col-span-1">
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-white">Серверы</h3>
              <div className="flex gap-2">
                <button
                  onClick={selectAllServers}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  Все
                </button>
                <button
                  onClick={deselectAllServers}
                  className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
                >
                  Ничего
                </button>
              </div>
            </div>
            
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {servers.map(server => (
                <label key={server.id} className="flex items-center gap-3 p-2 hover:bg-gray-700 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedServers.includes(server.id)}
                    onChange={() => toggleServerSelection(server.id)}
                    className="rounded border-gray-600 bg-gray-700"
                  />
                  <div>
                    <div className="text-white font-medium">{server.name}</div>
                    <div className="text-gray-400 text-sm">{server.ip}</div>
                  </div>
                </label>
              ))}
            </div>

            <div className="mt-4 p-3 bg-gray-700 rounded text-sm text-gray-300">
              Выбрано: {selectedServers.length} из {servers.length} серверов
            </div>
          </div>

          {/* История команд */}
          {commandHistory.length > 0 && (
            <div className="bg-gray-800 rounded-lg p-4 mt-4">
              <h3 className="font-semibold text-white mb-3">История команд</h3>
              <div className="space-y-2">
                {commandHistory.map((cmd, index) => (
                  <button
                    key={index}
                    onClick={() => setCommand(cmd)}
                    className="w-full text-left p-2 text-sm bg-gray-700 rounded hover:bg-gray-600 text-gray-300 font-mono truncate"
                    title={cmd}
                  >
                    {cmd}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Правая колонка - команда и результаты */}
        <div className="lg:col-span-2">
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-3">Команда для выполнения</h3>
              <textarea
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                placeholder="Введите команду для выполнения на выбранных серверах..."
                rows="4"
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none font-mono text-sm"
              />
              
              <div className="flex justify-between items-center mt-3">
                <div className="text-gray-400 text-sm">
                  Примеры: df -h, uptime, systemctl status nginx
                </div>
                <button
                  onClick={executeBatchCommand}
                  disabled={loading || selectedServers.length === 0}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? '🔄' : '⚡'}
                  {loading ? 'Выполнение...' : `Выполнить (${selectedServers.length})`}
                </button>
              </div>
            </div>

            {/* Results */}
            {results.length > 0 && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-white">Результаты</h3>
                  <div className={`px-3 py-1 rounded text-sm font-medium ${
                    getSuccessCount() === getTotalCount() 
                      ? 'bg-green-600 text-white' 
                      : getSuccessCount() > 0 
                        ? 'bg-yellow-600 text-white' 
                        : 'bg-red-600 text-white'
                  }`}>
                    {getSuccessCount()}/{getTotalCount()} успешно
                  </div>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {results.map((result, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${
                        result.success 
                          ? 'bg-green-900 border-green-600' 
                          : 'bg-red-900 border-red-600'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-semibold text-white">{result.server}</span>
                        <span className={`px-2 py-1 rounded text-xs ${
                          result.success ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                        }`}>
                          {result.success ? 'УСПЕХ' : 'ОШИБКА'}
                        </span>
                      </div>
                      
                      {result.success ? (
                        <pre className="text-green-200 text-sm font-mono whitespace-pre-wrap">
                          {result.output}
                        </pre>
                      ) : (
                        <div className="text-red-200 text-sm">
                          {result.error || result.output}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BatchOperations;