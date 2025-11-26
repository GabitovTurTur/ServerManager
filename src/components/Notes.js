import React, { useState, useEffect, useRef } from 'react';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [folders, setFolders] = useState([]);
  const [activeFolder, setActiveFolder] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' или 'list'
  const [newNote, setNewNote] = useState({
    title: '',
    content: '',
    folder: '',
    tags: [],
    color: 'blue',
    isRichText: false
  });
  const [newFolder, setNewFolder] = useState('');

  const editorRef = useRef(null);

  useEffect(() => {
    loadNotes();
    loadFolders();
  }, []);

  const loadNotes = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.loadNotes();
      if (result.success) {
        setNotes(result.notes || []);
      }
    }
  };

  const loadFolders = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.loadNoteFolders();
      if (result.success) {
        setFolders(result.folders || []);
      }
    }
  };

  const saveNotes = async (notesList) => {
    if (window.electronAPI) {
      await window.electronAPI.saveNotes(notesList);
    }
  };

  const saveFolders = async (foldersList) => {
    if (window.electronAPI) {
      await window.electronAPI.saveNoteFolders(foldersList);
    }
  };

  // Функции для форматирования текста
  const formatText = (command, value = null) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setNewNote({...newNote, content: editorRef.current.innerHTML});
    }
  };

  const insertList = (type) => {
    formatText('insert' + (type === 'ordered' ? 'OrderedList' : 'UnorderedList'));
  };

  const addNote = async () => {
    if (!newNote.title.trim()) {
      alert('Введите заголовок заметки');
      return;
    }

    const note = {
      ...newNote,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updatedNotes = [...notes, note];
    setNotes(updatedNotes);
    await saveNotes(updatedNotes);
    setShowAddForm(false);
    setNewNote({
      title: '',
      content: '',
      folder: '',
      tags: [],
      color: 'blue',
      isRichText: false
    });
  };

  const updateNote = async () => {
    if (!editingNote.title.trim()) return;

    const updatedNotes = notes.map(note =>
      note.id === editingNote.id 
        ? { ...editingNote, updatedAt: new Date().toISOString() }
        : note
    );
    
    setNotes(updatedNotes);
    await saveNotes(updatedNotes);
    setEditingNote(null);
  };

  const deleteNote = async (noteId) => {
    if (confirm('Удалить эту заметку?')) {
      const updatedNotes = notes.filter(note => note.id !== noteId);
      setNotes(updatedNotes);
      await saveNotes(updatedNotes);
    }
  };

  const addFolder = async () => {
    if (!newFolder.trim()) {
      alert('Введите название папки');
      return;
    }

    const folder = {
      id: Date.now().toString(),
      name: newFolder,
      color: 'gray'
    };

    const updatedFolders = [...folders, folder];
    setFolders(updatedFolders);
    await saveFolders(updatedFolders);
    setShowFolderForm(false);
    setNewFolder('');
  };

  const deleteFolder = async (folderId) => {
    if (confirm('Удалить папку? Заметки из этой папки будут перемещены в "Без папки"')) {
      const updatedNotes = notes.map(note =>
        note.folder === folderId ? { ...note, folder: '' } : note
      );
      setNotes(updatedNotes);
      await saveNotes(updatedNotes);

      const updatedFolders = folders.filter(folder => folder.id !== folderId);
      setFolders(updatedFolders);
      await saveFolders(updatedFolders);
    }
  };

  const getFolderNotesCount = (folderId) => {
    return notes.filter(note => note.folder === folderId).length;
  };

  const filteredNotes = notes.filter(note => {
    const matchesFolder = activeFolder === 'all' || note.folder === activeFolder;
    const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         note.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFolder && matchesSearch;
  });

  const getColorClass = (color) => {
    const colorMap = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      red: 'bg-red-500',
      yellow: 'bg-yellow-500',
      purple: 'bg-purple-500',
      pink: 'bg-pink-500',
      gray: 'bg-gray-500'
    };
    return colorMap[color] || 'bg-blue-500';
  };

  const formatContent = (content) => {
    if (!content) return '';
    
    // Простая обработка переносов строк
    return content.split('\n').map((line, index) => (
      <div key={index}>
        {line || <br />}
      </div>
    ));
  };

  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 md:mb-6 gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">Заметки</h1>
          <p className="text-gray-400 text-sm md:text-base">Организация мыслей и информации</p>
        </div>
        <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'bg-gray-700 text-gray-300'}`}
              title="Сетка"
            >
              ▦
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'bg-gray-700 text-gray-300'}`}
              title="Список"
            >
              ≡
            </button>
          </div>
          <div className="relative w-full md:w-64">
            <input
              type="text"
              placeholder="Поиск заметок..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-3 pr-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
            />
          </div>
          <button
            onClick={() => setShowFolderForm(true)}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors w-full md:w-auto text-sm"
          >
            + Папка
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors w-full md:w-auto text-sm"
          >
            + Заметка
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Боковая панель с папками */}
        <div className="lg:col-span-1">
          <div className="bg-gray-800 rounded-lg p-4">
            <h3 className="font-semibold text-white mb-4">Папки</h3>
            <div className="space-y-2">
              <button
                onClick={() => setActiveFolder('all')}
                className={`w-full text-left p-3 rounded-lg transition-colors flex justify-between items-center ${
                  activeFolder === 'all' 
                    ? 'bg-primary-600 text-white' 
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                <span>Все заметки</span>
                <span className="text-xs bg-gray-600 px-2 py-1 rounded-full">
                  {notes.length}
                </span>
              </button>
              
              {folders.map(folder => (
                <div key={folder.id} className="flex justify-between items-center group">
                  <button
                    onClick={() => setActiveFolder(folder.id)}
                    className={`flex-1 text-left p-3 rounded-lg transition-colors flex justify-between items-center ${
                      activeFolder === folder.id 
                        ? 'bg-primary-600 text-white' 
                        : 'text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    <span>{folder.name}</span>
                    <span className="text-xs bg-gray-600 px-2 py-1 rounded-full">
                      {getFolderNotesCount(folder.id)}
                    </span>
                  </button>
                  <button
                    onClick={() => deleteFolder(folder.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 ml-2"
                    title="Удалить папку"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Быстрые шаблоны */}
          <div className="bg-gray-800 rounded-lg p-4 mt-4">
            <h3 className="font-semibold text-white mb-3">Шаблоны</h3>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setNewNote({
                    title: 'Команда для сервера',
                    content: 'Команда: \nОписание: \nПримечания:',
                    folder: '',
                    tags: ['команда'],
                    color: 'blue',
                    isRichText: false
                  });
                  setShowAddForm(true);
                }}
                className="w-full text-left p-2 text-sm bg-gray-700 rounded hover:bg-gray-600 text-gray-300"
              >
                📝 Шаблон команды
              </button>
              <button
                onClick={() => {
                  setNewNote({
                    title: 'Конфигурация сервера',
                    content: 'Сервер: \nIP: \nПорты: \nНастройки:',
                    folder: '',
                    tags: ['сервер'],
                    color: 'green',
                    isRichText: false
                  });
                  setShowAddForm(true);
                }}
                className="w-full text-left p-2 text-sm bg-gray-700 rounded hover:bg-gray-600 text-gray-300"
              >
                🖥️ Конфиг сервера
              </button>
            </div>
          </div>
        </div>

        {/* Основная область с заметками */}
        <div className="lg:col-span-3">
          {/* Форма добавления/редактирования заметки */}
          {(showAddForm || editingNote) && (
            <div className="bg-gray-800 rounded-lg p-4 md:p-6 mb-6 border border-gray-700">
              <h3 className="text-lg font-semibold mb-4 text-white">
                {editingNote ? 'Редактировать заметку' : 'Новая заметка'}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Заголовок *
                  </label>
                  <input
                    type="text"
                    value={editingNote ? editingNote.title : newNote.title}
                    onChange={(e) => editingNote 
                      ? setEditingNote({...editingNote, title: e.target.value})
                      : setNewNote({...newNote, title: e.target.value})
                    }
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Заголовок заметки"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Папка
                    </label>
                    <select
                      value={editingNote ? editingNote.folder : newNote.folder}
                      onChange={(e) => editingNote
                        ? setEditingNote({...editingNote, folder: e.target.value})
                        : setNewNote({...newNote, folder: e.target.value})
                      }
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="">Без папки</option>
                      {folders.map(folder => (
                        <option key={folder.id} value={folder.id}>{folder.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">
                      Цвет
                    </label>
                    <select
                      value={editingNote ? editingNote.color : newNote.color}
                      onChange={(e) => editingNote
                        ? setEditingNote({...editingNote, color: e.target.value})
                        : setNewNote({...newNote, color: e.target.value})
                      }
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="blue">Синий</option>
                      <option value="green">Зеленый</option>
                      <option value="red">Красный</option>
                      <option value="yellow">Желтый</option>
                      <option value="purple">Фиолетовый</option>
                      <option value="pink">Розовый</option>
                      <option value="gray">Серый</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Теги (через запятую)
                  </label>
                  <input
                    type="text"
                    value={editingNote ? editingNote.tags.join(', ') : newNote.tags.join(', ')}
                    onChange={(e) => {
                      const tags = e.target.value.split(',').map(tag => tag.trim()).filter(Boolean);
                      editingNote
                        ? setEditingNote({...editingNote, tags})
                        : setNewNote({...newNote, tags})
                    }}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="сервер, команда, настройка"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Содержание
                    </label>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => formatText('bold')}
                        className="px-2 py-1 bg-gray-700 rounded text-sm text-white hover:bg-gray-600"
                        title="Жирный"
                      >
                        <strong>B</strong>
                      </button>
                      <button
                        onClick={() => formatText('italic')}
                        className="px-2 py-1 bg-gray-700 rounded text-sm text-white hover:bg-gray-600"
                        title="Курсив"
                      >
                        <em>I</em>
                      </button>
                      <button
                        onClick={() => formatText('underline')}
                        className="px-2 py-1 bg-gray-700 rounded text-sm text-white hover:bg-gray-600"
                        title="Подчеркивание"
                      >
                        <u>U</u>
                      </button>
                      <button
                        onClick={() => insertList('unordered')}
                        className="px-2 py-1 bg-gray-700 rounded text-sm text-white hover:bg-gray-600"
                        title="Маркированный список"
                      >
                        • List
                      </button>
                      <button
                        onClick={() => insertList('ordered')}
                        className="px-2 py-1 bg-gray-700 rounded text-sm text-white hover:bg-gray-600"
                        title="Нумерованный список"
                      >
                        1. List
                      </button>
                    </div>
                  </div>
                  <div
                    ref={editorRef}
                    contentEditable
                    dangerouslySetInnerHTML={{ 
                      __html: editingNote ? editingNote.content : newNote.content 
                    }}
                    onInput={(e) => {
                      const content = e.target.innerHTML;
                      editingNote
                        ? setEditingNote({...editingNote, content})
                        : setNewNote({...newNote, content})
                    }}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent min-h-[200px] overflow-y-auto"
                    style={{ 
                      whiteSpace: 'pre-wrap',
                      wordWrap: 'break-word'
                    }}
                  />
                </div>

                <div className="flex flex-col md:flex-row justify-end space-y-2 md:space-y-0 md:space-x-3">
                  <button
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingNote(null);
                    }}
                    className="px-4 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors w-full md:w-auto"
                  >
                    Отмена
                  </button>
                  <button
                    onClick={editingNote ? updateNote : addNote}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors w-full md:w-auto"
                  >
                    {editingNote ? 'Обновить' : 'Сохранить'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Форма добавления папки */}
          {showFolderForm && (
            <div className="bg-gray-800 rounded-lg p-4 md:p-6 mb-6 border border-gray-700">
              <h3 className="text-lg font-semibold mb-4 text-white">Новая папка</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Название папки *
                  </label>
                  <input
                    type="text"
                    value={newFolder}
                    onChange={(e) => setNewFolder(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Название папки"
                  />
                </div>
                <div className="flex flex-col md:flex-row justify-end space-y-2 md:space-y-0 md:space-x-3">
                  <button
                    onClick={() => setShowFolderForm(false)}
                    className="px-4 py-2 border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700 transition-colors w-full md:w-auto"
                  >
                    Отмена
                  </button>
                  <button
                    onClick={addFolder}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors w-full md:w-auto"
                  >
                    Создать папку
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Список заметок */}
          {filteredNotes.length === 0 ? (
            <div className="text-center py-8 md:py-12">
              <div className="text-gray-400 text-4xl md:text-6xl mb-4">📝</div>
              <h3 className="text-lg font-medium text-white">Нет заметок</h3>
              <p className="text-gray-400 mt-1">
                {searchTerm ? 'Ничего не найдено' : 'Создайте вашу первую заметку'}
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {filteredNotes.map(note => (
                <div 
                  key={note.id} 
                  className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-lg border border-gray-700 hover:border-primary-500 transition-colors"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${getColorClass(note.color)}`}></div>
                      <h3 className="font-semibold text-white text-base md:text-lg">{note.title}</h3>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setEditingNote(note)}
                        className="text-gray-400 hover:text-primary-500 transition-colors"
                        title="Редактировать"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => deleteNote(note.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                        title="Удалить"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="mb-3">
                    <div 
                      className="text-gray-300 text-sm line-clamp-4 rich-text-content"
                      dangerouslySetInnerHTML={{ __html: note.content }}
                    />
                  </div>

                  {note.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {note.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-3 border-t border-gray-700">
                    <span className="text-xs text-gray-500">
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </span>
                    {note.folder && (
                      <span className="text-xs px-2 py-1 bg-primary-500 text-white rounded">
                        {folders.find(f => f.id === note.folder)?.name}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNotes.map(note => (
                <div 
                  key={note.id} 
                  className="bg-gray-800 p-4 md:p-6 rounded-lg shadow-lg border border-gray-700 hover:border-primary-500 transition-colors"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className={`w-3 h-3 rounded-full ${getColorClass(note.color)}`}></div>
                      <h3 className="font-semibold text-white text-base md:text-lg flex-1">{note.title}</h3>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingNote(note)}
                          className="text-gray-400 hover:text-primary-500 transition-colors"
                          title="Редактировать"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteNote(note.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                          title="Удалить"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <div 
                      className="text-gray-300 text-sm rich-text-content"
                      dangerouslySetInnerHTML={{ __html: note.content }}
                    />
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-gray-700">
                    <div className="flex flex-wrap gap-1">
                      {note.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500">
                        {new Date(note.updatedAt).toLocaleDateString()}
                      </span>
                      {note.folder && (
                        <span className="text-xs px-2 py-1 bg-primary-500 text-white rounded">
                          {folders.find(f => f.id === note.folder)?.name}
                        </span>
                      )}
                    </div>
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

export default Notes;