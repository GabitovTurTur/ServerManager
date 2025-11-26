import React, { useState, useEffect } from 'react';

const CommandTemplates = () => {
  const [templates, setTemplates] = useState([]);
  const [servers, setServers] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedServer, setSelectedServer] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [commandOutput, setCommandOutput] = useState('');
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    command: '',
    description: '',
    category: 'system'
  });

  useEffect(() => {
    loadTemplates();
    loadServers();
  }, []);

  const loadTemplates = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.loadCommandTemplates();
      if (result.success) {
        setTemplates(result.templates || []);
      }
    }
  };

  const loadServers = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.loadServers();
      if (result.success) {
        setServers(result.servers || []);
      }
    }
  };

  const saveTemplates = async (templatesList) => {
    if (window.electronAPI) {
      await window.electronAPI.saveCommandTemplates(templatesList);
    }
  };

  const addTemplate = async () => {
    if (!newTemplate.name || !newTemplate.command) {
      alert('Заполните название и команду');
      return;
    }

    const template = {
      ...newTemplate,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };

    const updatedTemplates = [...templates, template];
    setTemplates(updatedTemplates);
    await saveTemplates(updatedTemplates);
    setShowAddForm(false);
    setNewTemplate({
      name: '',
      command: '',
      description: '',
      category: 'system'
    });
  };

  const deleteTemplate = async (templateId) => {
    if (confirm('Удалить шаблон?')) {
      const updatedTemplates = templates.filter(t => t.id !== templateId);
      setTemplates(updatedTemplates);
      await saveTemplates(updatedTemplates);
    }
  };

  const executeCommand = async () => {
    if (!selectedServer || !selectedTemplate) {
      alert('Выберите сервер и шаблон команды');
      return;
    }

    const server = servers.find(s => s.id === selectedServer);
    const template = templates.find(t => t.id === selectedTemplate);

    if (!server || !template) return;

    setCommandOutput('Выполнение команды...');

    // Имитация выполнения команды
    setTimeout(() => {
      setCommandOutput(`Команда выполнена на сервере ${server.name}\n\nКоманда: ${template.command}\n\nРезультат: Команда успешно выполнена\nВремя выполнения: 0.5с`);
    }, 2000);
  };

  const scrollToExecuteSection = () => {
    setTimeout(() => {
      const element = document.getElementById('execute-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const getCategoryColor = (category) => {
    const colors = {
      system: 'bg-blue-500 text-white',
      network: 'bg-green-500 text-white',
      security: 'bg-red-500 text-white',
      monitoring: 'bg-purple-500 text-white',
      other: 'bg-gray-500 text-white'
    };
    return colors[category] || colors.other;
  };

  const predefinedTemplates = [
    {
      name: 'Проверка диска',
      command: 'df -h',
      description: 'Показать использование дискового пространства',
      category: 'system'
    },
    {
      name: 'Загрузка системы',
      command: 'uptime',
      description: 'Показать время работы и нагрузку системы',
      category: 'system'
    },
    {
      name: 'Сетевые соединения',
      command: 'netstat -tulpn',
      description: 'Показать активные сетевые соединения',
      category: 'network'
    },
    {
      name: 'Процессы',
      command: 'top -bn1 | head -20',
      description: 'Показать топ процессов по использованию ресурсов',
      category: 'monitoring'
    }
  ];

  const addPredefinedTemplate = (template) => {
    const newTemplate = {
      ...template,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    const updatedTemplates = [...templates, newTemplate];
    setTemplates(updatedTemplates);
    saveTemplates(updatedTemplates);
  };

  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 md:mb-6 gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">Шаблоны команд</h1>
          <p className="text-gray-400 text-sm md:text-base">Быстрое выполнение часто используемых команд</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center space-x-2 w-full md:w-auto justify-center"
        >
          <span>+</span>
          <span>Добавить шаблон</span>
        </button>
      </div>

      {/* Быстрое выполнение */}
      <div id="execute-section" className="bg-gray-800 rounded-lg shadow-lg p-4 md:p-6 mb-4 md:mb-6 border border-gray-700">
        <h3 className="text-lg font-semibold mb-4 text-white">Быстрое выполнение</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Сервер</label>
            <select
              value={selectedServer}
              onChange={(e) => setSelectedServer(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Выберите сервер</option>
              {servers.map(server => (
                <option key={server.id} value={server.id}>{server.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Шаблон команды</label>
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Выберите шаблон</option>
              {templates.map(template => (
                <option key={template.id} value={template.id}>{template.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={executeCommand}
              disabled={!selectedServer || !selectedTemplate}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Выполнить
            </button>
          </div>
        </div>

        {commandOutput && (
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Результат:</label>
            <pre className="bg-gray-900 p-4 rounded-lg text-sm font-mono whitespace-pre-wrap border border-gray-700 text-white max-h-60 overflow-y-auto">
              {commandOutput}
            </pre>
          </div>
        )}
      </div>

      {/* Предопределенные шаблоны */}
      <div className="bg-gray-800 rounded-lg shadow-lg p-4 md:p-6 mb-4 md:mb-6 border border-gray-700">
        <h3 className="text-lg font-semibold mb-4 text-white">Готовые шаблоны</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {predefinedTemplates.map((template, index) => (
            <div key={index} className="border border-gray-700 rounded-lg p-4 bg-gray-750">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-white text-base md:text-lg">{template.name}</h4>
                <span className={`px-2 py-1 rounded text-xs ${getCategoryColor(template.category)}`}>
                  {template.category}
                </span>
              </div>
              <p className="text-sm text-gray-400 mb-3">{template.description}</p>
              <code className="block bg-gray-900 p-2 rounded text-sm font-mono mb-3 text-white">
                {template.command}
              </code>
              <button
                onClick={() => addPredefinedTemplate(template)}
                className="w-full px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm"
              >
                Добавить в мои шаблоны
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Форма добавления шаблона */}
      {showAddForm && (
        <div className="bg-gray-800 rounded-lg shadow-lg p-4 md:p-6 mb-4 md:mb-6 border border-gray-700">
          <h3 className="text-lg font-semibold mb-4 text-white">Добавить шаблон команды</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Название</label>
              <input
                type="text"
                value={newTemplate.name}
                onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Моя команда"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Команда</label>
              <textarea
                value={newTemplate.command}
                onChange={(e) => setNewTemplate({...newTemplate, command: e.target.value})}
                rows="3"
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono"
                placeholder="Введите команду для выполнения на сервере"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Описание</label>
              <textarea
                value={newTemplate.description}
                onChange={(e) => setNewTemplate({...newTemplate, description: e.target.value})}
                rows="2"
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Описание команды"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Категория</label>
              <select
                value={newTemplate.category}
                onChange={(e) => setNewTemplate({...newTemplate, category: e.target.value})}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="system">Система</option>
                <option value="network">Сеть</option>
                <option value="security">Безопасность</option>
                <option value="monitoring">Мониторинг</option>
                <option value="other">Другое</option>
              </select>
            </div>
            <div className="flex flex-col md:flex-row justify-end space-y-2 md:space-y-0 md:space-x-3">
              <button
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 w-full md:w-auto"
              >
                Отмена
              </button>
              <button
                onClick={addTemplate}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 w-full md:w-auto"
              >
                Сохранить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Мои шаблоны */}
      <div className="bg-gray-800 rounded-lg shadow-lg p-4 md:p-6 border border-gray-700">
        <h3 className="text-lg font-semibold mb-4 text-white">Мои шаблоны команд</h3>
        {templates.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <div className="text-4xl mb-2">⚡</div>
            <p>Нет сохраненных шаблонов команд</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map(template => (
              <div key={template.id} className="border border-gray-700 rounded-lg p-4 bg-gray-750">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-white text-base md:text-lg">{template.name}</h4>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        setSelectedTemplate(template.id);
                        scrollToExecuteSection();
                      }}
                      className="text-green-500 hover:text-green-400"
                      title="Выполнить"
                    >
                      ▶️
                    </button>
                    <button
                      onClick={() => deleteTemplate(template.id)}
                      className="text-red-500 hover:text-red-400"
                      title="Удалить"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-400 mb-2">{template.description}</p>
                <code className="block bg-gray-900 p-2 rounded text-sm font-mono mb-2 text-white">
                  {template.command}
                </code>
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span className={`px-2 py-1 rounded ${getCategoryColor(template.category)}`}>
                    {template.category}
                  </span>
                  <span>Создано: {new Date(template.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CommandTemplates;