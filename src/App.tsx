import { useState, useEffect } from 'react';
import { Menu, Plus, Settings2, Trash2, MessageSquare, Bot } from 'lucide-react';
import { MessageItem, ChatInput } from './components/ChatLayout';
import { SettingsModal } from './components/SettingsModal';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useChatFlow } from './hooks/useChatFlow';
import { ChatSession, AppSettings, DEFAULT_SETTINGS } from './types';

export default function App() {
  const [settings, setSettings] = useLocalStorage<AppSettings>('app_settings', DEFAULT_SETTINGS);
  const [chats, setChats] = useLocalStorage<ChatSession[]>('app_chats', []);
  const [currentChatId, setCurrentChatId] = useState<string | null>(chats.length > 0 ? chats[0].id : null);
  
  const [showSidebar, setShowSidebar] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Apply theme class to HTML node
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    if (settings.theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(settings.theme);
    }
  }, [settings.theme]);

  const currentChat = chats.find(c => c.id === currentChatId);

  const createNewChat = () => {
    const newChat: ChatSession = {
      id: crypto.randomUUID(),
      title: 'New Chat',
      messages: [],
      updatedAt: Date.now(),
    };
    setChats(prev => [newChat, ...prev]);
    setCurrentChatId(newChat.id);
    if (window.innerWidth < 1024) setShowSidebar(false);
    return newChat.id;
  };

  const updateChat = (id: string, partial: Partial<ChatSession>) => {
    setChats(prev => prev.map(c => c.id === id ? { ...c, ...partial } : c));
  };
  
  const getChat = (id: string) => chats.find(c => c.id === id);

  const { sendMessage, isGenerating, error } = useChatFlow(
    currentChatId,
    updateChat,
    createNewChat,
    getChat,
    settings,
    setShowSettings
  );

  const handleDeleteChat = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setChats(prev => prev.filter(c => c.id !== id));
    if (currentChatId === id) {
      setCurrentChatId(chats.filter(c => c.id !== id)[0]?.id || null);
    }
  };

  return (
    <div className="flex h-screen w-full bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-100 overflow-hidden font-sans">
      
      {/* Sidebar Overlay (Mobile) */}
      {showSidebar && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity" 
          onClick={() => setShowSidebar(false)} 
        />
      )}

      {/* Sidebar */}
      <div 
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-gray-50 dark:bg-zinc-950 flex flex-col transition-transform duration-300 ease-in-out border-r border-gray-200 dark:border-zinc-800 ${
          showSidebar ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-3">
          <button 
            onClick={createNewChat}
            className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800/80 rounded-xl transition-all font-medium text-sm text-gray-700 dark:text-zinc-300"
          >
            <span className="flex items-center gap-2">
              <Bot size={18} /> New Chat
            </span>
            <Plus size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {chats.map(chat => (
            <button
              key={chat.id}
              onClick={() => {
                 setCurrentChatId(chat.id);
                 if (window.innerWidth < 1024) setShowSidebar(false);
              }}
              className={`w-full group flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${
                currentChatId === chat.id 
                ? 'bg-gray-200/60 dark:bg-zinc-800 text-gray-900 dark:text-zinc-100 font-medium' 
                : 'text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800/50'
              }`}
            >
              <span className="truncate flex items-center gap-3">
                <MessageSquare size={16} className="opacity-70" />
                {chat.title}
              </span>
              <Trash2 
                size={16} 
                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all ml-2" 
                onClick={(e) => handleDeleteChat(e, chat.id)}
              />
            </button>
          ))}
        </div>

        <div className="p-3 border-t border-gray-200 dark:border-zinc-800 mt-auto">
          <button 
            onClick={() => setShowSettings(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-700 dark:text-zinc-300 font-medium text-sm transition-colors"
          >
            <Settings2 size={18} />
            Settings
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full w-full bg-white dark:bg-zinc-900 overflow-hidden relative">
        
        {/* Header (Mobile & Title) */}
        <header className="flex items-center justify-between px-4 py-3 h-14 border-b border-gray-100 dark:border-zinc-800/50 lg:border-transparent shrink-0">
          <div className="flex items-center gap-3">
            <button 
              className="lg:hidden p-2 -ml-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              onClick={() => setShowSidebar(true)}
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-lg text-gray-800 dark:text-zinc-200 tracking-tight">OpenWebUI Open</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-zinc-800 dark:text-zinc-400 border border-blue-200 dark:border-zinc-700">BYOK</span>
            </div>
          </div>
          <button 
            className="lg:hidden p-2 -mr-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
            onClick={createNewChat}
          >
            <Plus size={20} />
          </button>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto w-full pb-4 scroll-smooth">
          {(!currentChat || currentChat.messages.length === 0) ? (
            <div className="h-full flex flex-col items-center justify-center p-8 max-w-2xl mx-auto text-center animate-in fade-in zoom-in-95 duration-500">
              <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-6 shadow-sm ring-1 ring-black/5 dark:ring-white/5">
                <Bot size={32} className="text-gray-900 dark:text-zinc-100" />
              </div>
              <h1 className="text-3xl font-semibold mb-2 text-gray-900 dark:text-zinc-100 tracking-tight">How can I help you today?</h1>
              <p className="text-gray-500 dark:text-zinc-400 mb-8 max-w-sm">Bring your own AI Studio API key and chat with Gemini models seamlessly.</p>
              
              {!settings.apiKey && (
                 <button 
                   onClick={() => setShowSettings(true)}
                   className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-medium transition-all shadow-md shadow-blue-500/20 active:scale-95"
                 >
                   <Settings2 size={18} /> Configure API Key First
                 </button>
              )}
            </div>
          ) : (
            <div className="pb-32">
              {currentChat.messages.map(msg => (
                 <MessageItem key={msg.id} message={msg} />
              ))}
              {error && (
                <div className="max-w-3xl mx-auto mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm flex items-center gap-3">
                  <span className="font-bold">Error:</span> {error}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-white via-white dark:from-zinc-900 dark:via-zinc-900 to-transparent pt-6 pb-6 px-4 pointer-events-none">
          <div className="max-w-4xl mx-auto w-full pointer-events-auto">
            <ChatInput onSendMessage={sendMessage} disabled={isGenerating} />
            <div className="text-center mt-3 text-xs text-gray-400 dark:text-zinc-500 font-medium">
              AI can make mistakes. Remember to verify important information.
            </div>
          </div>
        </div>

      </div>

      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
        settings={settings}
        updateSettings={(p) => setSettings(s => ({...s, ...p}))}
        chats={chats}
        setChats={setChats}
      />
    </div>
  );
}

