import { useState, useCallback } from 'react';
import { Message, ChatSession, AppSettings, Attachment } from '../types';

export function useChatFlow(
  currentChatId: string | null,
  updateChat: (id: string, partial: Partial<ChatSession>) => void,
  createNewChat: () => string,
  getChat: (id: string) => ChatSession | undefined,
  settings: AppSettings,
  setShowSettings: (v: boolean) => void
) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(async (content: string, attachments: Attachment[] = []) => {
    if (!content.trim() && attachments.length === 0) return;

    if (!settings.apiKey) {
      setError('API Key is missing. Please set your BYOK AI Studio API key in Settings.');
      setShowSettings(true);
      return;
    }

    let chatId = currentChatId;
    let chat = chatId ? getChat(chatId) : undefined;
    
    // Auto-create chat if none selected
    if (!chat || !chatId) {
      chatId = createNewChat();
      chat = getChat(chatId);
    }
    
    if (!chatId || !chat) return; // Fallback sync

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      attachments,
      timestamp: Date.now(),
    };

    const newMessages = [...chat.messages, userMessage];

    // Determine title if first message
    let title = chat.title;
    if (chat.messages.length === 0 && content) {
      title = content.slice(0, 30) + (content.length > 30 ? '...' : '');
    } else if (chat.messages.length === 0) {
      title = "New Chat (Image)";
    }

    updateChat(chatId, {
      title,
      messages: newMessages,
      updatedAt: Date.now()
    });

    setIsGenerating(true);
    setError(null);

    // Create placeholder for assistant response
    const assistantMessageId = crypto.randomUUID();
    const assistantMessagePlaceholder: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    // Add placeholder immediately
    updateChat(chatId, {
      messages: [...newMessages, assistantMessagePlaceholder],
      updatedAt: Date.now()
    });

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': settings.apiKey,
        },
        body: JSON.stringify({
          messages: newMessages,
          model: settings.chatModel,
          systemInstruction: settings.systemPrompt,
          memory: settings.memory,
          thinkingMode: settings.thinkingMode
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `HTTP error! status: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No body in response');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let done = false;
      let fullAssistantText = '';

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
           const chunkValue = decoder.decode(value, { stream: true });
           
           // chunkValue may contain multiple SSE events: data: { "text": "foo" }\n\n
           const lines = chunkValue.split('\n');
           for (const line of lines) {
             if (line.startsWith('data: ')) {
               const dataStr = line.replace('data: ', '').trim();
               if (dataStr === '[DONE]') {
                 done = true;
                 break;
               }
               if (dataStr) {
                 try {
                   const parsed = JSON.parse(dataStr);
                   if (parsed.error) {
                       throw new Error(parsed.error);
                   }
                   if (parsed.text) {
                     fullAssistantText += parsed.text;
                     // Update the chat state incrementally
                     updateChat(chatId, {
                       updatedAt: Date.now(),
                       messages: [
                         ...newMessages,
                         {
                           ...assistantMessagePlaceholder,
                           content: fullAssistantText
                         }
                       ]
                     });
                   }
                 } catch (e: any) {
                    if (e.message !== 'Unexpected end of JSON input') {
                        throw e;
                    }
                 }
               }
             }
           }
        }
      }

    } catch (err: any) {
      console.error('Streaming error:', err);
      setError(err.message || 'An error occurred during generation.');
      // Update the placeholder with error text if we caught an error early
      const currentChat = getChat(chatId);
      if (currentChat) {
         updateChat(chatId, {
           messages: currentChat.messages.map(m => 
             m.id === assistantMessageId 
             ? { ...m, content: m.content + (m.content ? '\n\n' : '') + `**Error:** ${err.message}` }
             : m
           ),
           updatedAt: Date.now()
         });
      }
    } finally {
      setIsGenerating(false);
    }
  }, [currentChatId, getChat, updateChat, createNewChat, settings, setShowSettings]);

  return { sendMessage, isGenerating, error };
}
