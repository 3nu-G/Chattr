import express from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Maximum payload size for large texts/system prompts/images
  app.use(express.json({ limit: '50mb' }));

  // Chat API Endpoint
  app.post('/api/chat', async (req, res) => {
    let headersSent = false;
    try {
      const { messages, model, systemInstruction, memory, thinkingMode } = req.body;
      const apiKey = req.headers['x-api-key'] as string;

      if (!apiKey) {
        return res.status(401).json({ error: 'API key is required. Please set it in Settings.' });
      }

      const ai = new GoogleGenAI({ apiKey });

      // Build context
      let finalSystemInstruction = systemInstruction || '';
      if (memory) {
        finalSystemInstruction += `\n\n[USER MEMORY/CONTEXT]:\n${memory}`;
      }
      if (thinkingMode) {
        finalSystemInstruction += `\n\n[INSTRUCTION]: Please think step-by-step and show your reasoning in <thinking>...</thinking> XML tags before giving the final answer.`;
      }

      const formattedMessages = messages.map((m: any) => {
        const parts: any[] = [];
        if (m.content) {
          parts.push({ text: m.content });
        }
        if (m.attachments && m.attachments.length > 0) {
          m.attachments.forEach((att: any) => {
             // expects format: data:image/png;base64,iVBOR...
             const [header, base64Data] = att.data.split(',');
             const mimeType = header.replace('data:', '').replace(';base64', '');
             parts.push({
               inlineData: {
                 mimeType: mimeType || att.mimeType,
                 data: base64Data
               }
             });
          });
        }
        return {
          role: m.role === 'assistant' ? 'model' : 'user',
          parts
        };
      });

      const responseStream = await ai.models.generateContentStream({
        model: model || 'gemini-2.5-flash',
        contents: formattedMessages,
        config: {
          systemInstruction: finalSystemInstruction 
            ? { role: 'system', parts: [{ text: finalSystemInstruction }]} 
            : undefined,
        }
      });

      for await (const chunk of responseStream) {
        if (!headersSent) {
          res.setHeader('Content-Type', 'text/event-stream');
          res.setHeader('Cache-Control', 'no-cache');
          res.setHeader('Connection', 'keep-alive');
          headersSent = true;
        }
         
        if (chunk.text) {
          res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
        }
      }
      if (!headersSent) {
        // Fallback if empty
        res.setHeader('Content-Type', 'text/event-stream');
        res.write('data: [DONE]\n\n');
        return res.end();
      }
      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error: any) {
      console.error('Chat API Error:', error);
      let errorMsg = error.message || 'Internal Server Error';
      
      // Graceful invalid key format matching
      if (errorMsg.includes('API_KEY_INVALID') || errorMsg.includes('API key not valid')) {
        errorMsg = 'Invalid API key. Please check your credentials in Settings.';
      }

      if (!headersSent) {
        res.status(400).json({ error: errorMsg });
      } else {
        res.write(`data: ${JSON.stringify({ error: errorMsg })}\n\n`);
        res.end();
      }
    }
  });

  // WebDAV Push
  app.post('/api/webdav/push', async (req, res) => {
    try {
      const { url, username, password, chats } = req.body;
      const auth = Buffer.from(`${username}:${password}`).toString('base64');
      const targetUrl = url.endsWith('/') ? `${url}openwebui_chats.json` : `${url}/openwebui_chats.json`;
      
      const response = await fetch(targetUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(chats, null, 2)
      });
      
      if (!response.ok) throw new Error(`WebDAV HTTP Error: ${response.status}`);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // WebDAV Pull
  app.post('/api/webdav/pull', async (req, res) => {
    try {
      const { url, username, password } = req.body;
      const auth = Buffer.from(`${username}:${password}`).toString('base64');
      const targetUrl = url.endsWith('/') ? `${url}openwebui_chats.json` : `${url}/openwebui_chats.json`;
      
      const response = await fetch(targetUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${auth}`,
        }
      });
      
      if (response.status === 404) return res.json({ chats: [] }); // not found yet
      if (!response.ok) throw new Error(`WebDAV HTTP Error: ${response.status}`);
      
      const chats = await response.json();
      res.json({ success: true, chats });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
