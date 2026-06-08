import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load environmental variables
dotenv.config();

// Lazily initialize standard Google GenAI client
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY is missing. Please configure it in your Secrets panel inside Google AI Studio.');
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON requests
  app.use(express.json());

  // AI Troubleshooter API route (Server-side proxy for API Key protection supporting custom client keys and OpenAI)
  app.post('/api/troubleshoot', async (req, res) => {
    try {
      const { userProblem, operator, currentIp, apiProvider, apiKey, apiModel } = req.body;

      if (!userProblem) {
        res.status(400).json({ error: 'لطفاً شرح مشکل خود را وارد کنید.' });
        return;
      }

      const activeProvider = apiProvider || 'gemini';
      const activeKey = apiKey || (activeProvider === 'gemini' ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY);
      const activeModel = apiModel || (activeProvider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini');

      if (!activeKey) {
        res.status(200).json({
          status: 'fallback',
          solution: `کلید امنیتی هوش مصنوعی (${activeProvider === 'gemini' ? 'GEMINI_API_KEY' : 'OPENAI_API_KEY'}) پیدا نشد.\n\n` +
            `لطفاً کلید امنیتی اختصاصی خود را در بخش تنظیمات پیشرفته هوش مصنوعی وارد کنید تا به اینترنت متصل شوید و راهکار دریافت کنید.\n\n` +
            `همچنین می‌توانید از راهنماهای عمومی زیر استفاده کنید:\n` +
            `۱. آی‌پی فعال کلاینت خود را به رنج دیگری تغییر دهید.\n` +
            `۲. گزینه TLS ورکر کلودفلر خود را بررسی کنید.\n` +
            `۳. قابلیت Fragment را در نرم‌افزار اندروید خود خاموش/روشن کنید.`
        });
        return;
      }

      // System Instructions and user prompt
      const systemInstruction = 
        "شما یک کارشناس ارشد امنیت شبکه و دور زدن سانسور و فیلترینگ شدید اینترنت در ایران هستید. " +
        "هدف شما کمک به کاربران در راه‌اندازی، اتصال و عیب‌یابی بستر پروکسی VLESS روی کلودفلر ورکرز و کلاینت‌های اندروید (مثل v2rayNG و Nekobox) است. " +
        "پاسخ‌های شما باید کاملاً محترمانه، همدردانه، خلاصه، گام‌به‌گام و به زبان فارسی سلیس باشد. از درج جزییات فنی بیهوده و اصطلاحات خیلی سخت خودداری کنید. " +
        "راهکارهای عملی برای همراه اول، ایرانسل و رایتل ارائه دهید (مانند استفاده از فرگمنت، آی‌پی تمیز، آدرس SNI، تغییر پورت به 443 یا 80 و غیره).";

      const promptMessage = 
        `سوال کاربر: "${userProblem}"\n` +
        `اپراتور اینترنت کاربر: ${operator || "نامشخص/کلی"}\n` +
        `آی‌پی تمیز کلودفلر کلاینت: ${currentIp || "استفاده از آی‌پی پیش‌فرض"}\n\n` +
        `لطفاً یک پاسخ کاملاً کاربردی با ۲ یا ۳ بند گام به گام در قالب متنی خوانا ارائه کن تا مشکل کلاینت اندرویدی کاربر به سرعت حل شود.`;

      let textSolution = '';

      if (activeProvider === 'gemini') {
        const client = new GoogleGenAI({ apiKey: activeKey });
        const response = await client.models.generateContent({
          model: activeModel,
          contents: promptMessage,
          config: {
            systemInstruction: systemInstruction,
            temperature: 0.7,
            maxOutputTokens: 1000
          }
        });
        textSolution = response.text || 'پاسخی از سمت مدل هوش مصنوعی دریافت نشد. لطفا بعدا تلاش فرمایید.';
      } else if (activeProvider === 'openai') {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${activeKey}`
          },
          body: JSON.stringify({
            model: activeModel,
            messages: [
              { role: 'system', content: systemInstruction },
              { role: 'user', content: promptMessage }
            ],
            temperature: 0.7,
            max_tokens: 1000
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData?.error?.message || `پاسخ خطای سرور لوکال یا OpenAI: ${response.statusText}`);
        }

        const data: any = await response.json();
        textSolution = data?.choices?.[0]?.message?.content || 'پاسخی از سمت مدل هوش مصنوعی دریافت نشد. لطفا بعدا تلاش فرمایید.';
      } else {
        throw new Error('سیستم ارائه‌دهنده تعریف شده پشتیبانی نمی‌شود.');
      }

      res.json({
        status: 'success',
        solution: textSolution
      });
    } catch (error: any) {
      console.error('Error in AI Troubleshooter endpoint:', error);
      res.status(500).json({
        error: 'خطا در برقراری ارتباط با موتور هوش مصنوعی. لطفاً صحت کلید و مدل انتخابی را بررسی کنید.',
        details: error.message
      });
    }
  });

  // Helper to generate dynamic BPB-compatible Base64 paths
  function getBpbPath(protocol: 'vless' | 'trojan') {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let junk = '';
    const limit = Math.floor(Math.random() * (16 - 8 + 1)) + 8;
    for (let i = 0; i < limit; i++) {
      junk += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const bpbConfig = {
      junk: junk,
      protocol: protocol === 'vless' ? 'vl' : 'tr',
      mode: 'proxyip',
      panelIPs: []
    };
    return `/${Buffer.from(JSON.stringify(bpbConfig)).toString('base64')}`;
  }

  // BPB worker script provider containing baked-in defaults for extreme ease-of-use
  let cachedBpbScript: string | null = null;
  app.get('/api/bpb-worker-script', async (req, res) => {
    try {
      const uuid = (req.query.uuid as string) || '';
      const trojanPassword = (req.query.trojan as string) || '';
      const cleanIp = (req.query.ip as string) || '';
      const subPath = (req.query.subpath as string) || '';

      if (!cachedBpbScript) {
        // Fetch official precompiled high-perf BPB Worker code
        const response = await fetch('https://github.com/bia-pain-bache/BPB-Worker-Panel/releases/download/v4.2.2/worker.js');
        if (!response.ok) {
          throw new Error('فایرباکس: خطا در دریافت اسکریپت نسخه v4.2.2 از گیت‌هاب رلیزز');
        }
        cachedBpbScript = await response.text();
      }

      // Pre-fill user configured environment parameters as first-class runtime fallbacks
      const injection = `
  t = t || {};
  t.UUID = t.UUID || "${uuid}";
  t.TR_PASS = t.TR_PASS || "${trojanPassword}";
  t.PROXY_IP = t.PROXY_IP || "${cleanIp}";
  t.SUB_PATH = t.SUB_PATH || "${subPath}";
`;
      let customized = cachedBpbScript;
      customized = customized.replace('async fetch(e,t){', `async fetch(e,t){${injection}`);

      res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="worker.js"');
      res.send(customized);
    } catch (err: any) {
      console.error('Error serving BPB script:', err);
      res.status(500).send(`خطا در شخصی‌سازی کدهای BPB ورکر: ${err.message}`);
    }
  });

  // BPB Base64 Subscription Generator Route (VLESS and Trojan Only)
  app.get('/api/sub', (req, res) => {
    try {
      const uuid = (req.query.uuid as string) || 'a686b206-8fb8-410e-8515-bdbe5846a8be';
      const trojanPassword = (req.query.trojan as string) || 'bpb-pass';
      const host = (req.query.host as string) || 'my-tunnel.workers.dev';
      const queryPorts = (req.query.ports as string) || '443,2053,2083,2087,2096,8443';
      const queryProtocols = (req.query.protocols as string) || 'vless,trojan';
      const queryIps = (req.query.ips as string) || '';

      const ports = queryPorts.split(',').map(p => parseInt(p, 10)).filter(p => !isNaN(p));
      const protocols = queryProtocols.split(',').map(p => p.trim().toLowerCase());
      
      let ips = queryIps ? queryIps.split(',').map(ip => ip.trim()) : [
        '104.16.14.35',
        '162.159.136.21',
        '104.17.150.111',
        '162.159.200.123',
        '104.18.3.15',
        '104.19.243.104',
        '172.67.210.156',
        '162.159.140.4'
      ];

      const configs: string[] = [];

      for (const ip of ips) {
        if (!ip) continue;
        for (const port of ports) {
          const isTls = port === 443 || port === 2053 || port === 2083 || port === 2087 || port === 2096 || port === 8443;
          
          for (const proto of protocols) {
            if (proto === 'vless') {
              const bpbPath = getBpbPath('vless');
              const pathEncoded = encodeURIComponent(`${bpbPath}?ed=2560`);
              const alias = `BPB-VLESS-${ip.replace(/\./g, '-')}-${port}`;
              configs.push(`vless://${uuid}@${ip}:${port}?encryption=none&security=${isTls ? 'tls' : 'none'}&sni=${host}&fp=chrome&type=ws&host=${host}&path=${pathEncoded}&alpn=http/1.1#${encodeURIComponent(alias)}`);
            } else if (proto === 'trojan') {
              const bpbPath = getBpbPath('trojan');
              const pathEncoded = encodeURIComponent(`${bpbPath}?ed=2560`);
              const alias = `BPB-Trojan-${ip.replace(/\./g, '-')}-${port}`;
              configs.push(`trojan://${trojanPassword}@${ip}:${port}?security=${isTls ? 'tls' : 'none'}&sni=${host}&fp=chrome&type=ws&host=${host}&path=${pathEncoded}&alpn=http/1.1#${encodeURIComponent(alias)}`);
            }
          }
        }
      }

      const responseText = configs.join('\r\n');
      const base64Response = Buffer.from(responseText).toString('base64');
      
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.send(base64Response);
    } catch (err: any) {
      console.error('Error in Subscription node:', err);
      res.status(500).send('Error generating sub profile');
    }
  });

  // Vite integration for development mode or static folder delivery in production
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
    console.log(`Cloudflare Bypass server is running on http://localhost:${PORT}`);
  });
}

startServer();
