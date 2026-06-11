import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Bot, User, ArrowUp, Paperclip, X, FileImage } from 'lucide-react';
import { Message, ChatSession, AppSettings, Attachment } from '../types';

export function ChatInput({ onSendMessage, disabled }: { onSendMessage: (msg: string, atts: Attachment[]) => void, disabled: boolean }) {
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [content]);

  const handleSend = () => {
    if ((content.trim() || attachments.length > 0) && !disabled) {
      onSendMessage(content.trim(), attachments);
      setContent('');
      setAttachments([]);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'; // Reset after send
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      Array.from(e.target.files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (ev) => {
           if (ev.target?.result && typeof ev.target.result === 'string') {
               setAttachments(prev => [...prev, {
                 name: file.name,
                 mimeType: file.type,
                 data: ev.target!.result as string
               }]);
           }
        };
        reader.readAsDataURL(file);
      });
    }
    // reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="relative flex flex-col w-full bg-gray-50 dark:bg-zinc-800 rounded-3xl border border-gray-200 dark:border-zinc-700 shadow-sm focus-within:ring-2 focus-within:ring-zinc-400 dark:focus-within:ring-zinc-600 focus-within:border-transparent transition-all mx-auto max-w-4xl p-2">
      
      {/* Attachments Preview */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 p-2">
          {attachments.map((att, i) => (
             <div key={i} className="relative group flex items-center gap-2 bg-gray-200 dark:bg-zinc-700 px-3 py-1.5 rounded-xl text-sm">
                {att.mimeType.startsWith('image/') ? (
                  <img src={att.data} alt="attachment" className="w-8 h-8 object-cover rounded-md" />
                ) : (
                  <FileImage size={16} className="text-gray-500" />
                )}
                <span className="truncate max-w-[100px] text-xs text-gray-700 dark:text-zinc-300">{att.name}</span>
                <button 
                  onClick={() => removeAttachment(i)} 
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </button>
             </div>
          ))}
        </div>
      )}

      <div className="flex items-end w-full">
        <button 
           onClick={() => fileInputRef.current?.click()}
           className="p-2 mb-1 ml-1 text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-zinc-100 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded-full transition-colors"
           disabled={disabled}
        >
           <Paperclip size={20} />
        </button>
        <input 
           type="file" 
           ref={fileInputRef} 
           onChange={handleFileChange} 
           className="hidden" 
           multiple 
           accept="image/*,.pdf,.txt"
        />

        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message OpenWebUI Clone..."
          className="flex-1 w-full max-h-[200px] py-3 pl-3 pr-12 bg-transparent text-gray-900 dark:text-zinc-100 placeholder-gray-500 dark:placeholder-zinc-400 resize-none outline-none overflow-y-auto"
          rows={1}
          disabled={disabled}
        />
        <button
          onClick={handleSend}
          disabled={(!content.trim() && attachments.length === 0) || disabled}
          className="absolute right-3 bottom-3 p-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-full hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:bg-gray-300 dark:disabled:bg-zinc-700 disabled:text-gray-500 dark:disabled:text-zinc-400"
        >
          <ArrowUp size={18} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}

const renderThinkingBlocks = (content: string) => {
  const parts = content.split(/(<thinking>|<\/thinking>)/g);
  let inThinking = false;
  let out = '';
  for (const p of parts) {
    if (p === '<thinking>') { 
        inThinking = true; 
        out += '\n> **Thinking Process:**\n> '; 
        continue; 
    }
    if (p === '</thinking>') { 
        inThinking = false; 
        out += '\n\n'; 
        continue; 
    }
    if (inThinking) {
      out += p.replace(/\n/g, '\n> ');
    } else {
      out += p;
    }
  }
  return out;
};

export function MessageItem({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  const processedContent = !isUser ? renderThinkingBlocks(message.content) : message.content;

  return (
    <div className={`flex w-full py-6 sm:py-8 px-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-4xl w-full mx-auto gap-4 sm:gap-6 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full mt-1 ${isUser ? 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300' : 'bg-green-600 text-white'}`}>
          {isUser ? <User size={18} /> : <Bot size={18} />}
        </div>
        
        {/* Content Box */}
        <div className={`flex-1 overflow-hidden flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
            <div className={`prose prose-zinc dark:prose-invert max-w-full text-[15px] leading-relaxed break-words
              ${isUser ? 'bg-zinc-100 dark:bg-zinc-800 px-5 py-3 rounded-2xl rounded-tr-sm inline-block w-auto max-w-[85%]' : 'w-full'}`}
            >
              {message.attachments && message.attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {message.attachments.map((att, i) => (
                    att.mimeType.startsWith('image/') ? 
                      <img key={i} src={att.data} alt="attachment" className="max-w-[200px] max-h-[200px] object-cover rounded-xl shadow-sm border border-gray-200 dark:border-zinc-700" />
                    : 
                      <div key={i} className="flex items-center gap-2 bg-gray-200 dark:bg-zinc-700 px-3 py-2 rounded-xl text-xs"><FileImage size={16}/> {att.name}</div>
                  ))}
                </div>
              )}

              {isUser ? (
                 <div className="whitespace-pre-wrap">{processedContent}</div>
              ) : (
                <ReactMarkdown 
                  remarkPlugins={[remarkMath]}
                  rehypePlugins={[rehypeKatex]}
                >
                  {processedContent}
                </ReactMarkdown>
              )}
            </div>
        </div>
      </div>
    </div>
  );
}
