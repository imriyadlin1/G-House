import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load variables from .env
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini API client
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY is not defined. Please add it via Secrets setting.');
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// REST Route to proxy Hebrew Chatbot conversation
app.post('/api/chat', async (req, res) => {
  try {
    const { history, system_instruction, model_name } = req.body;

    if (!history || !Array.isArray(history)) {
      res.status(400).json({ error: 'Missing or invalid chat history parameter.' });
      return;
    }

    // Lazy load and fetch AI Client
    const ai = getAIClient();

    // Map chat messages to Gemini's expected contents structure
    const contents = history.map((msg: any) => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.text }]
    }));

    // Choose target model or default
    const selectedModel = model_name || 'gemini-3.5-flash';

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents,
      config: {
        systemInstruction: system_instruction || 'אתה עוזר בית חכם עבור משפחת G-House. ענה תמיד בעברית.'
      }
    });

    const replyText = response.text || 'מצטער, לא הצלחתי לעבד את ההסבר. נסה שוב.';
    res.json({ reply: replyText });
  } catch (error: any) {
    console.error('Gemini API Route Error:', error);
    res.status(500).json({ error: error.message || 'שגיאת מערכת בעת עיבוד תשובת ה-AI.' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

async function bootstrap() {
  // Vite dynamic mounting
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`G-House Full-stack Server running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
