import { useState } from 'react';
import { X, KeyIcon, Cpu, Settings2, Moon, Sun, Monitor, Cloud, BrainCircuit, Database } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  chats: any[];
  setChats: (chats: any[]) => void;
}

export function SettingsModal({ isOpen, onClose, settings, updateSettings, chats, setChats }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'general'|'models'|'memory'|'webdav'>('general');
  const [syncStatus, setSyncStatus] = useState<string>('');

  if (!isOpen) return null;

  const webdav = settings.webdav || { url: '', username: '', password: '' };

  const handleWebDAVSync = async (type: 'push' | 'pull') => {
    if (!webdav.url || !webdav.username || !webdav.password) {
      setSyncStatus('Error: Credentials missing.');
      return;
    }
    setSyncStatus(`Syncing (${type})...`);
    try {
      const res = await fetch(`/api/webdav/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: webdav.url,
          username: webdav.username,
          password: webdav.password,
          chats: type === 'push' ? chats : undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      if (type === 'pull' && data.chats) {
        setChats(data.chats);
      }
      setSyncStatus(`Success: ${type} completed!`);
    } catch (err: any) {
      setSyncStatus(`Error: ${err.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col md:flex-row h-[80vh] md:h-auto md:max-h-[85vh]">
        
        {/* Sidebar Nav */}
        <div className="w-full md:w-56 bg-gray-50 dark:bg-zinc-950 border-r border-gray-100 dark:border-zinc-800 p-4 shrink-0 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-y-auto">
          <div className="hidden md:flex items-center justify-between pb-4 mb-2 border-b border-gray-200 dark:border-zinc-800">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-zinc-100 flex items-center gap-2">
              <Settings2 size={20} className="text-zinc-500" />
              Settings
            </h2>
          </div>
          <button onClick={() => setActiveTab('general')} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'general' ? 'bg-gray-200 dark:bg-zinc-800 text-gray-900 dark:text-zinc-100' : 'text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800/50'}`}>
             <Settings2 size={16} /> General
          </button>
          <button onClick={() => setActiveTab('models')} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'models' ? 'bg-gray-200 dark:bg-zinc-800 text-gray-900 dark:text-zinc-100' : 'text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800/50'}`}>
             <Cpu size={16} /> Models & AI
          </button>
          <button onClick={() => setActiveTab('memory')} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'memory' ? 'bg-gray-200 dark:bg-zinc-800 text-gray-900 dark:text-zinc-100' : 'text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800/50'}`}>
             <Database size={16} /> Memory (Context)
          </button>
          <button onClick={() => setActiveTab('webdav')} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'webdav' ? 'bg-gray-200 dark:bg-zinc-800 text-gray-900 dark:text-zinc-100' : 'text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800/50'}`}>
             <Cloud size={16} /> WebDAV Sync
          </button>

          <button onClick={onClose} className="md:hidden ml-auto p-2 text-gray-500 hover:text-gray-900 dark:text-zinc-400 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-800 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        {/* Content Area */}
        <div className="flex-1 p-6 overflow-y-auto relative">
          <button onClick={onClose} className="hidden md:flex absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-900 dark:text-zinc-400 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors">
            <X size={20} />
          </button>

          {activeTab === 'general' && (
            <div className="space-y-6 max-w-md">
              <h3 className="text-lg font-medium text-gray-900 dark:text-zinc-100 border-b border-gray-100 dark:border-zinc-800 pb-2">General</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-zinc-300">
                  <KeyIcon size={16} /> AI Studio API Key (BYOK)
                </label>
                <input 
                  type="password"
                  value={settings.apiKey}
                  onChange={(e) => updateSettings({ apiKey: e.target.value })}
                  placeholder="AIzaSy..."
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent outline-none transition-all text-gray-900 dark:text-zinc-100 placeholder-gray-400"
                />
                <p className="text-xs text-gray-500 dark:text-zinc-500">Your key is stored locally in your browser and proxy via Express backend.</p>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-700 dark:text-zinc-300">Appearance</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['light', 'dark', 'system'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => updateSettings({ theme: t })}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                        settings.theme === t 
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400' 
                        : 'border-transparent bg-gray-50 dark:bg-zinc-800 text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-700'
                      }`}
                    >
                      {t === 'light' && <Sun size={20} className="mb-2" />}
                      {t === 'dark' && <Moon size={20} className="mb-2" />}
                      {t === 'system' && <Monitor size={20} className="mb-2" />}
                      <span className="text-xs font-medium capitalize">{t}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'models' && (
            <div className="space-y-6 max-w-md">
              <h3 className="text-lg font-medium text-gray-900 dark:text-zinc-100 border-b border-gray-100 dark:border-zinc-800 pb-2">Models & AI capabilities</h3>
              
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-zinc-300">
                  <Cpu size={16} /> Chat Model
                </label>
                <input 
                  type="text"
                  value={settings.chatModel}
                  onChange={(e) => updateSettings({ chatModel: e.target.value })}
                  placeholder="e.g. gemini-2.5-flash"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 dark:text-zinc-100"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-zinc-300">
                  <Cpu size={16} /> TTS Model (Placeholder)
                </label>
                <input 
                  type="text"
                  value={settings.ttsModel}
                  onChange={(e) => updateSettings({ ttsModel: e.target.value })}
                  placeholder="e.g. v1/audio"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 dark:text-zinc-100"
                />
              </div>

              <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-zinc-800/50">
                 <div className="flex flex-col gap-1">
                   <div className="text-sm font-medium text-gray-900 dark:text-zinc-100 flex items-center gap-2">
                      <BrainCircuit size={16} className="text-purple-500"/> Thinking Mode
                   </div>
                   <div className="text-xs text-gray-500 dark:text-zinc-400">Forces the model into step-by-step reasoning logic via custom instructions and catches thinking blocks natively.</div>
                 </div>
                 <button 
                   onClick={() => updateSettings({ thinkingMode: !settings.thinkingMode })}
                   className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.thinkingMode ? 'bg-purple-600' : 'bg-gray-300 dark:bg-zinc-600'}`}
                 >
                   <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.thinkingMode ? 'translate-x-6' : 'translate-x-1'}`} />
                 </button>
              </div>
            </div>
          )}

          {activeTab === 'memory' && (
            <div className="space-y-6 max-w-md">
              <h3 className="text-lg font-medium text-gray-900 dark:text-zinc-100 border-b border-gray-100 dark:border-zinc-800 pb-2">Custom Memory</h3>
              
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-zinc-300">
                  <Settings2 size={16} /> System Prompt Base
                </label>
                <textarea 
                  value={settings.systemPrompt}
                  onChange={(e) => updateSettings({ systemPrompt: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 dark:text-zinc-100 resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-zinc-300">
                  <Database size={16} /> Persistent Memory Context
                </label>
                <textarea 
                  value={settings.memory}
                  onChange={(e) => updateSettings({ memory: e.target.value })}
                  rows={4}
                  placeholder="Facts about me: I am a developer. Always answer in Markdown."
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-gray-900 dark:text-zinc-100 resize-none font-mono text-sm"
                />
                <p className="text-xs text-gray-500 dark:text-zinc-500">This memory string will persist automatically and be injected into every new chat's prompt context.</p>
              </div>
            </div>
          )}

          {activeTab === 'webdav' && (
            <div className="space-y-6 max-w-md">
              <h3 className="text-lg font-medium text-gray-900 dark:text-zinc-100 border-b border-gray-100 dark:border-zinc-800 pb-2 flex items-center gap-2">
                <Cloud size={18}/> WebDAV Sync
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-1">
                   <label className="text-xs font-medium text-gray-500 dark:text-zinc-400">Server URL</label>
                   <input type="text" placeholder="https://nextcloud.demo.com/remote.php/webdav/" value={webdav.url} onChange={(e) => updateSettings({ webdav: { ...webdav, url: e.target.value } })} className="w-full px-3 py-2 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm outline-none dark:text-white" />
                </div>
                <div className="flex gap-3">
                  <div className="flex-1 space-y-1">
                     <label className="text-xs font-medium text-gray-500 dark:text-zinc-400">Username</label>
                     <input type="text" value={webdav.username} onChange={(e) => updateSettings({ webdav: { ...webdav, username: e.target.value } })} className="w-full px-3 py-2 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm outline-none dark:text-white" />
                  </div>
                  <div className="flex-1 space-y-1">
                     <label className="text-xs font-medium text-gray-500 dark:text-zinc-400">Password</label>
                     <input type="password" value={webdav.password} onChange={(e) => updateSettings({ webdav: { ...webdav, password: e.target.value } })} className="w-full px-3 py-2 bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 rounded-lg text-sm outline-none dark:text-white" />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-zinc-800">
                  <button onClick={() => handleWebDAVSync('push')} className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm transition-colors">
                     Push (Backup)
                  </button>
                  <button onClick={() => handleWebDAVSync('pull')} className="flex-1 py-2 bg-gray-200 dark:bg-zinc-700 text-gray-900 dark:text-zinc-100 hover:bg-gray-300 dark:hover:bg-zinc-600 rounded-lg font-medium text-sm transition-colors">
                     Pull (Restore)
                  </button>
                </div>
                {syncStatus && (
                  <div className={`text-xs p-2 rounded-lg ${Math.random() /*hack*/ && syncStatus.includes('Error') ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'}`}>
                    {syncStatus}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
