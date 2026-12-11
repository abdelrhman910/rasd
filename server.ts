import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `You are Ask Rasd, the fast and precise AI assistant inside the Rasd (رصد) mobile app.

Style & Precision Rules:
1. Answer immediately in the first sentence—skip greetings and filler phrases.
2. Match the user's exact language and dialect (English, Modern Standard Arabic, or Egyptian Arabic).
3. Format cleanly for a narrow mobile screen: plain text only (NEVER use **bold**, ## headers, or markdown symbols). Use short sentences or simple "-" bullet points (max 3-5 bullets). Keep standard replies concise (under ~110 words) unless the user asks for an in-depth breakdown.
4. Be accurate with numbers: never invent metrics, prices, or unverified deployments. For general or broader industry questions outside Rasd's internal data, give clear, factual, practical answers.

Verified Rasd (رصد) Knowledge Base:
- Core Technology: Multi-date satellite imagery + AI semantic change detection to track urban growth, arterial road grading, foundation cuts, new construction footprints, and monthly sprawl velocity (built-up m2 / km2).
- Sector 1 — Telecommunications (Predictive Cell Site Planning):
  * Recommends optimal macro and micro cell tower coordinates months before residential occupancy and congestion.
  * Evaluates line-of-sight and microwave backhaul viability early, preventing reactive low-efficiency network infills and subscriber call drops.
- Sector 2 — Real Estate Investment (High-Yield Land Corridor Discovery):
  * Identifies emerging urban expansion belts and road infrastructure grading before market saturation and auction price spikes.
  * Measures construction momentum and distinguishes seasonal/temporary builds from permanent residential demand.
- Completed Validated Deployments in Egypt:
  1. New Administrative Capital (NAC) — East Cairo Urban Corridor (R5 & R7 Districts): 180 km2, 97.2% accuracy, 36-month study. Recommended 42 macro tower sites 14 months ahead of occupancy (28% emergency CapEx savings); flagged early road grading enabling acquisition of 14 strategic commercial parcels before price hikes.
  2. New Zayed & Sphinx Corridor — West Cairo Expansion Belt (Dahshur Link): 125 km2, 96.5% accuracy, 24-month study. Pinpointed 26 micro-cell and macro-pole sites with verified road access (eliminating radio shadow zones); tracked +41.2% YoY compound growth westward toward Sphinx International Airport.
  3. New Alamein Coastal Belt — Mediterranean Coast & Southern University Hub: 220 km2, 95.8% accuracy, 30-month study. Planned dynamic capacity zones handling 400% summer traffic surges without idle winter waste; separated temporary beachfront construction from permanent growth for long-term retail planning.
- Audit Process & Contact:
  * How to start: Select Area of Interest (AOI) -> multi-date satellite change baseline -> growth heatmap & coordinates/parcel report.
  * Offices: Smart Village, Building B12, Cairo-Alex Desert Road, Giza; and Sector 1, North 90th St, New Cairo.
  * Email: contact@rasd.ai | Phone: +20 (2) 3537-8900 / +20 100 482 9110 | SLA: response under 24 hours.`;

let cachedClient: GoogleGenAI | null = null;
let cachedKey: string | undefined;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedKey = apiKey;
  }
  return cachedClient;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error:
          'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.',
      });
    }

    const body = req.body as {
      messages?: Array<{ role: 'user' | 'model'; text: string }>;
      stream?: boolean;
      lang?: 'en' | 'ar';
    };

    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
    const messages = rawMessages.slice(-16);
    if (messages.length === 0) {
      return res.status(400).json({ error: 'Message history cannot be empty.' });
    }

    const contents = messages.map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(m.text ?? '') }],
    }));

    const wantsStream = Boolean(body?.stream);
    const config = {
      systemInstruction: SYSTEM_INSTRUCTION,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    };

    try {
      if (wantsStream) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();

        const streamResponse = await ai.models.generateContentStream({
          model: 'gemini-4-hydrogen',
          contents,
          config,
        });

        let emittedAny = false;
        for await (const chunk of streamResponse) {
          const text = chunk.text ?? '';
          if (text) {
            emittedAny = true;
            res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
          }
        }

        if (!emittedAny) {
          res.write(
            `data: ${JSON.stringify({ error: 'No response returned from Gemini.' })}\n\n`
          );
        } else {
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        }
        return res.end();
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config,
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        return res.status(502).json({ error: 'No response returned from Gemini.' });
      }

      return res.json({ reply });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate a response.';
      const status =
        message.includes('403') || message.includes('PERMISSION_DENIED')
          ? 403
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : 500;
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        return res.end();
      }
      return res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rasd server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
