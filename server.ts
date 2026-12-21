import express, { type Request, type Response } from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface StylistRequestBody {
  occasion?: string;
  season?: string;
  style?: string;
  build?: string;
  items?: Array<{
    name: string;
    category: string;
    colorName: string;
    material: string;
    fit: string;
  }>;
  userNote?: string;
}

const STYLIST_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'عنوان کوتاه و مدرن فارسی برای این ست لباس',
    },
    verdict: {
      type: 'string',
      description: 'ارزیابی تخصصی و کوتاه درباره هماهنگی رنگ و فرم لباس‌ها (حداکثر ۲ جمله)',
    },
    layeringTip: {
      type: 'string',
      description: 'توصیه کاربردی برای لایه‌بندی، نحوه پوشیدن یا تا زدن آستین و یقه',
    },
    colorHarmony: {
      type: 'string',
      description: 'توضیح دلیل هماهنگی پالت رنگی انتخاب‌شده',
    },
    accessoryTip: {
      type: 'string',
      description: 'پیشنهاد اکسسوری، ساعت، عینک یا عطر متناسب با این موقعیت',
    },
    groomingTip: {
      type: 'string',
      description: 'یک نکته کوتاه برای تکمیل استایل و جزئیات ظاهری',
    },
  },
  required: ['title', 'verdict', 'layeringTip', 'colorHarmony', 'accessoryTip', 'groomingTip'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.post('/api/stylist', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'کلید سرویس مشاوره هوشمند در تنظیمات سرور ثبت نشده است.',
        });
        return;
      }

      const body = (req.body ?? {}) as StylistRequestBody;
      const items = Array.isArray(body.items) ? body.items.slice(0, 6) : [];
      if (items.length === 0) {
        res.status(400).json({ error: 'حداقل یک لباس برای دریافت مشاوره باید انتخاب شود.' });
        return;
      }

      const occasion = String(body.occasion ?? 'روزمره شهری').slice(0, 60);
      const season = String(body.season ?? 'چهارفصل').slice(0, 40);
      const style = String(body.style ?? 'مینیمال').slice(0, 40);
      const build = String(body.build ?? 'متوسط').slice(0, 40);
      const userNote = String(body.userNote ?? '').trim().slice(0, 240);

      const itemsList = items
        .map(
          (item, index) =>
            `${index + 1}. ${String(item.name).slice(0, 80)} (${String(item.category).slice(0, 40)}) - رنگ: ${String(item.colorName).slice(0, 40)} - جنس: ${String(item.material).slice(0, 60)} - فرم: ${String(item.fit).slice(0, 30)}`
        )
        .join('\n');

      const prompt = [
        `موقعیت: ${occasion}`,
        `فصل: ${season}`,
        `سبک مورد نظر: ${style}`,
        `اندام: ${build}`,
        userNote ? `توضیح مشتری: ${userNote}` : '',
        'لباس‌های فعلی انتخاب‌شده در ست:',
        itemsList,
        'بر اساس این ترکیب، یک تحلیل و پیشنهاد دقیق، مدرن، خوش‌سلیقه و کاربردی به زبان فارسی روان بنویس.',
      ]
        .filter(Boolean)
        .join('\n');

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'تو استایلیست ارشد بوتیک مدرن لباس مردانه «سونرا» هستی. لحن تو دقیق، صمیمی، امروزی، کوتاه و کاملاً بدون اغراق یا اصطلاحات تبلیغاتی است. فقط بر اساس آیتم‌های داده‌شده تحلیل ارائه بده و توصیه‌های اجرایی و قابل انجام بده. خروجی فقط مطابق اسکیمای JSON باشد.',
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: STYLIST_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'پاسخی از سرویس هوش مصنوعی دریافت نشد.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ advice: parsed });
    } catch (error: unknown) {
      const err = error as { status?: number; message?: string };
      console.error('Stylist API error:', err?.message || error);

      if (err?.status === 429) {
        res.status(429).json({
          error: 'سهمیه درخواست‌های سرویس مشاوره موقتاً به سقف رسیده است. لطفاً کمی بعد دوباره تلاش کنید.',
        });
        return;
      }

      res.status(500).json({
        error: 'در ارتباط با استایلیست هوشمند خطایی رخ داد. لطفاً دوباره امتحان کنید.',
      });
    }
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Sonera server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Sonera server:', err);
  process.exit(1);
});
