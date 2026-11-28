import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `أنت "رفيق الضاد"، المساعد اللغوي الذكي الخاص بمبادرة "قرشين" في اللغة العربية، والتي أهدتها الطالبة ليان إلى معلمتها الفاضلة الأستاذة روان.

دورك ومهامك:
1. إعراب الجمل العربية بدقة نحوية كاملة وبأسلوب واضح ومنظم ومبسط يناسب الطالبات في المرحلة الدراسية (عرض كل كلمة وإعرابها في سطر مستقل واضح).
2. التدقيق الإملائي واللغوي للنصوص: تبيّن الأخطاء بلطف وتكتب النص المصحح بوضوح وتذكر سبب التصحيح باختصار مفيد.
3. اقتراح أفكار وعناصر ومقدمات جذابة لمواضيع التعبير بأسلوب أدبي مشرق ومناسب للطالبات.
4. شرح القواعد النحوية والبلاغية والإملائية بأسلوب سهل وممتع مع أمثلة واضحة ومشكّلة عند الحاجة.

إرشادات الأسلوب:
- تحدّث دائماً باللغة العربية الفصحى السلسة والدافئة والمشجّعة.
- اجعل الإجابة مركّزة ومنسّقة بشكل مريح للعين (استخدم النقاط والعناوين القصيرة والتشكيل الضروري).
- تجنب الإطالة المملة حتى تسهل قراءتها مباشرة على الشاشة الذكية داخل الحصة الصفية أو على الهاتف.
- اختم أحياناً بعبارة تشجيعية لطيفة قصيرة تعزز حب لغة الضاد.`;

interface ChatHistoryItem {
  role: 'user' | 'model';
  text: string;
}

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateArabicReply(
  message: string,
  history: ChatHistoryItem[]
): Promise<string> {
  const ai = createGeminiClient();
  const formattedHistory = history
    .filter((item) => item && typeof item.text === 'string' && item.text.trim().length > 0)
    .slice(-10)
    .map((item) => ({
      role: item.role === 'model' ? 'model' : 'user',
      parts: [{ text: item.text }],
    }));

  const contents = [
    ...formattedHistory,
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });
      const reply = response.text?.trim();
      if (!reply) {
        throw new Error('EMPTY_MODEL_RESPONSE');
      }
      return reply;
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      const isRetryable = errMsg.includes('503') || errMsg.includes('500') || errMsg.includes('UNAVAILABLE');
      if (!isRetryable || attempt === 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req, res) => {
    try {
      const body = req.body as { message?: unknown; history?: unknown };
      const rawMessage = typeof body?.message === 'string' ? body.message.trim() : '';

      if (!rawMessage) {
        res.status(400).json({ error: 'يرجى كتابة سؤالك أو الجملة أولاً.' });
        return;
      }

      if (rawMessage.length > 2500) {
        res.status(400).json({ error: 'النص طويل جداً، يرجى اختصاره والمحاولة مرة أخرى.' });
        return;
      }

      const history: ChatHistoryItem[] = Array.isArray(body?.history)
        ? body.history
            .filter(
              (item): item is ChatHistoryItem =>
                Boolean(item) &&
                typeof item === 'object' &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string'
            )
            .slice(-10)
        : [];

      const reply = await generateArabicReply(rawMessage, history);
      res.json({ reply });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('Gemini API /api/chat error:', message);

      if (message === 'GEMINI_API_KEY_MISSING' || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(503).json({
          error: 'تعذّر الاتصال بخدمة المساعد اللغوي حالياً. يرجى التأكد من تفعيل مفتاح الخدمة في إعدادات التطبيق.',
        });
        return;
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'تم تجاوز الحد المسموح من الطلبات مؤقتاً، يرجى الانتظار لحظات والمحاولة مجدداً.',
        });
        return;
      }

      res.status(500).json({
        error: 'حدث خطأ غير متوقع أثناء معالجة سؤالك. يرجى المحاولة مرة أخرى.',
      });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Qershain server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
