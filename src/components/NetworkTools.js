import React, { useState } from 'react';

const NetworkTools = () => {
  const [activeTool, setActiveTool] = useState('traceroute');
  const [input, setInput] = useState('');
  const [results, setResults] = useState('');
  const [loading, setLoading] = useState(false);
  const [portScanResults, setPortScanResults] = useState([]);

  const tools = [
    { id: 'traceroute', name: 'Traceroute', icon: '🔄', placeholder: 'example.com или IP' },
    { id: 'whois', name: 'WHOIS Lookup', icon: '🔍', placeholder: 'domain.com' },
    { id: 'port-scan', name: 'Port Scan', icon: '🔒', placeholder: '192.168.1.1' },
    { id: 'dns-lookup', name: 'DNS Lookup', icon: '🌐', placeholder: 'domain.com' },
    { id: 'speed-test', name: 'Speed Test', icon: '🚀', placeholder: 'Нажмите для запуска' }
  ];

  const executeTool = async () => {
    if (!input.trim() && activeTool !== 'speed-test') {
      alert('Введите значение для проверки');
      return;
    }

    setLoading(true);
    setResults('Выполнение...');

    try {
      let result;
      switch (activeTool) {
        case 'traceroute':
          result = await window.electronAPI.traceroute(input);
          break;
        case 'whois':
          result = await window.electronAPI.whois(input);
          break;
        case 'port-scan':
          result = await window.electronAPI.portScan(input, '21,22,80,443,8080,3306,5432,27017');
          if (result.success) {
            setPortScanResults(result.results);
            setResults(`Найдено открытых портов: ${result.results.filter(r => r.open).length}`);
          }
          break;
        case 'dns-lookup':
          result = await window.electronAPI.dnsLookup(input);
          break;
        case 'speed-test':
          result = await window.electronAPI.speedTest({});
          break;
        default:
          result = { success: false, error: 'Неизвестный инструмент' };
      }

      if (result.success) {
        if (activeTool !== 'port-scan') {
          setResults(result.output || 'Успешно выполнено');
        }
      } else {
        setResults(`Ошибка: ${result.error}`);
      }
    } catch (error) {
      setResults(`Ошибка: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getToolDescription = () => {
    const descriptions = {
      'traceroute': 'Трассировка маршрута до указанного хоста',
      'whois': 'Информация о домене из WHOIS базы данных',
      'port-scan': 'Сканирование открытых портов на указанном хосте',
      'dns-lookup': 'DNS запрос для получения IP адресов домена',
      'speed-test': 'Тест скорости интернет соединения'
    };
    return descriptions[activeTool] || '';
  };

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Сетевые инструменты</h1>
        <p className="text-gray-400">Диагностика и анализ сетевых соединений</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Боковая панель с инструментами */}
        <div className="lg:col-span-1">
          <div className="bg-gray-800 rounded-lg p-4">
            <h3 className="font-semibold text-white mb-4">Инструменты</h3>
            <div className="space-y-2">
              {tools.map(tool => (
                <button
                  key={tool.id}
                  onClick={() => {
                    setActiveTool(tool.id);
                    setResults('');
                    setPortScanResults([]);
                    if (tool.id === 'speed-test') setInput('');
                  }}
                  className={`w-full text-left p-3 rounded-lg transition-colors flex items-center gap-3 ${
                    activeTool === tool.id 
                      ? 'bg-blue-600 text-white' 
                      : 'text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <span className="text-lg">{tool.icon}</span>
                  <span>{tool.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Основная область */}
        <div className="lg:col-span-3">
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-2">
                {tools.find(t => t.id === activeTool)?.name}
              </h3>
              <p className="text-gray-400 text-sm">{getToolDescription()}</p>
            </div>

            {/* Input area */}
            {activeTool !== 'speed-test' && (
              <div className="flex gap-3 mb-6">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={tools.find(t => t.id === activeTool)?.placeholder}
                  className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none"
                />
                <button
                  onClick={executeTool}
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                >
                  {loading ? '🔄' : '▶️'}
                  {loading ? 'Выполнение...' : 'Запуск'}
                </button>
              </div>
            )}

            {activeTool === 'speed-test' && (
              <div className="mb-6">
                <button
                  onClick={executeTool}
                  disabled={loading}
                  className="w-full py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-3 text-lg"
                >
                  {loading ? '🔄' : '🚀'}
                  {loading ? 'Тестирование скорости...' : 'Запустить Speed Test'}
                </button>
              </div>
            )}

            {/* Results area */}
            <div className="bg-gray-900 rounded-lg p-4 min-h-[200px]">
              {activeTool === 'port-scan' && portScanResults.length > 0 ? (
                <div>
                  <h4 className="text-white font-semibold mb-3">Результаты сканирования портов:</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {portScanResults.map((result, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg border ${
                          result.open 
                            ? 'bg-green-900 border-green-600' 
                            : 'bg-gray-800 border-gray-600'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-white font-mono">Port {result.port}</span>
                          <span className={`text-xs px-2 py-1 rounded ${
                            result.open ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'
                          }`}>
                            {result.open ? 'OPEN' : 'CLOSED'}
                          </span>
                        </div>
                        <div className="text-gray-400 text-xs mt-1">{result.service}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <pre className="text-gray-300 whitespace-pre-wrap font-mono text-sm">
                  {results}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkTools;