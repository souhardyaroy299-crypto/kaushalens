import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_LANGUAGES = new Set(['en', 'bn', 'hi']);

const LANGUAGE_NAME_MAP: Record<string, string> = {
  en: 'English',
  bn: 'Bengali (বাংলা script)',
  hi: 'Hindi (हिन्दी Devanagari script)',
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', aiConfigured: Boolean(getGeminiClient()) });
  });

  // Multilingual AI Teacher endpoint (server-side Gemini Interactions API)
  app.post('/api/ai/teacher', async (req, res) => {
    try {
      const body = req.body ?? {};
      const message = typeof body.message === 'string' ? body.message.trim() : '';
      const language = typeof body.language === 'string' && ALLOWED_LANGUAGES.has(body.language)
        ? body.language
        : 'en';
      const contextTopic = typeof body.contextTopic === 'string' ? body.contextTopic.slice(0, 160) : '';
      const rawHistory = Array.isArray(body.history) ? body.history.slice(-6) : [];

      if (!message || message.length > 1200) {
        return res.status(400).json({
          error: 'Please enter a question between 1 and 1200 characters.',
          aiGenerated: false,
        });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'The AI Teacher service is currently unavailable. Please configure GEMINI_API_KEY in Settings > Secrets.',
          unavailable: true,
          aiGenerated: false,
        });
      }

      const historyText = rawHistory
        .filter((h: unknown): h is { role: string; content: string } =>
          Boolean(h && typeof h === 'object' && typeof (h as { content?: unknown }).content === 'string'),
        )
        .map((h: { role: string; content: string }) => `${h.role === 'assistant' ? 'Teacher' : 'Learner'}: ${h.content.slice(0, 500)}`)
        .join('\n');

      const prompt = [
        contextTopic ? `Current topic context: ${contextTopic}` : '',
        historyText ? `Recent conversation:\n${historyText}` : '',
        `Learner question: ${message}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const systemInstruction = `You are KaushalLens AI Teacher, a patient, encouraging digital literacy tutor for beginners.
Respond strictly in ${LANGUAGE_NAME_MAP[language]}.
Keep explanations clear, jargon-free, structured with short steps or bullet points, and practical for everyday computer learners.
End with one brief practical exercise or suggestion the learner can try right inside the KaushalLens Practice Lab.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: 'The AI Teacher returned an empty response. Please try asking again.',
          aiGenerated: false,
        });
      }

      return res.json({ reply, language, aiGenerated: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unexpected AI service error';
      console.error('AI Teacher error:', msg);
      return res.status(502).json({
        error: 'Unable to reach the AI Teacher right now. Showing static learning guidance instead.',
        unavailable: true,
        aiGenerated: false,
      });
    }
  });

  // Event-grounded AI Evaluation Feedback endpoint
  // IMPORTANT: Never lets the LLM invent scores or completion; consumes verified evaluation result only.
  app.post('/api/ai/feedback', async (req, res) => {
    try {
      const body = req.body ?? {};
      const language = typeof body.language === 'string' && ALLOWED_LANGUAGES.has(body.language)
        ? body.language
        : 'en';
      const challengeTitle = typeof body.challengeTitle === 'string' ? body.challengeTitle.slice(0, 160) : 'Practice Challenge';
      const score = Number(body.score);
      const accuracy = Number(body.accuracy);
      const stepsCompleted = Number(body.stepsCompleted);
      const totalSteps = Number(body.totalSteps);
      const errorCount = Number(body.errorCount);
      const status = body.status === 'Completed' ? 'Completed' : 'Needs Improvement';
      const completedStepLabels = Array.isArray(body.completedStepLabels)
        ? body.completedStepLabels.slice(0, 10).map((s: unknown) => String(s).slice(0, 160))
        : [];
      const missedStepLabels = Array.isArray(body.missedStepLabels)
        ? body.missedStepLabels.slice(0, 10).map((s: unknown) => String(s).slice(0, 160))
        : [];

      if (!Number.isFinite(score) || !Number.isFinite(totalSteps) || totalSteps < 1) {
        return res.status(400).json({ error: 'Invalid evaluation payload.', aiGenerated: false });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI coaching is temporarily unavailable. Verified rule-based results are still recorded accurately.',
          unavailable: true,
          aiGenerated: false,
        });
      }

      const input = `Verified assessment data (do NOT alter numbers or claim unverified completion):
Challenge: ${challengeTitle}
Status: ${status}
Score: ${Math.round(score)}/100
Accuracy: ${Math.round(accuracy)}%
Steps Completed: ${Math.round(stepsCompleted)}/${Math.round(totalSteps)}
Operation Errors: ${Math.round(errorCount)}
Completed Steps: ${completedStepLabels.join(' | ') || 'None'}
Missed Steps: ${missedStepLabels.join(' | ') || 'None'}`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input,
        system_instruction: `You are KaushalLens Assessment Coach. Write feedback strictly in ${LANGUAGE_NAME_MAP[language]}.
Never change the verified score or claim a missed step was completed.
Return valid JSON matching the requested schema.`,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string', description: 'Warm, concise 2-3 sentence summary explaining what was done correctly and what was missed.' },
              strengths: { type: 'array', items: { type: 'string' }, description: 'Up to 3 concrete strengths from verified completed steps.' },
              improvements: { type: 'array', items: { type: 'string' }, description: 'Up to 3 concrete correction tips based on missed steps or errors.' },
              nextPractice: { type: 'string', description: 'One concise next practice activity recommendation.' },
            },
            required: ['summary', 'strengths', 'improvements', 'nextPractice'],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        return res.status(502).json({ error: 'Empty AI feedback response.', aiGenerated: false });
      }
      const parsed = JSON.parse(rawJson);
      return res.json({
        summary: String(parsed.summary ?? ''),
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3).map(String) : [],
        improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 3).map(String) : [],
        nextPractice: String(parsed.nextPractice ?? ''),
        aiGenerated: true,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unexpected AI feedback error';
      console.error('AI Feedback error:', msg);
      return res.status(502).json({
        error: 'Unable to generate AI coaching right now. Verified deterministic evaluation is displayed below.',
        unavailable: true,
        aiGenerated: false,
      });
    }
  });

  // Return JSON 404 for unknown API routes instead of SPA HTML
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve built frontend in production (including when NODE_ENV is unset by the host)
  const distPath = path.resolve(__dirname, __dirname.endsWith('dist') ? '.' : 'dist');
  const indexHtml = path.join(distPath, 'index.html');
  const hasBuiltClient = fs.existsSync(indexHtml);
  const isBundledProd = path.basename(__filename) === 'server.js';
  const isExplicitDev = process.env.NODE_ENV === 'development' || process.env.npm_lifecycle_event === 'dev';
  const isProd = process.env.NODE_ENV === 'production' || isBundledProd || (!isExplicitDev && hasBuiltClient);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    if (!hasBuiltClient) {
      console.error(`Missing production client build at ${indexHtml}. Run "npm run build" first.`);
      process.exit(1);
    }
    app.use(
      express.static(distPath, {
        index: false,
        maxAge: '1h',
      }),
    );
    app.get('*', (_req, res) => {
      res.sendFile(indexHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KaushalLens server (${isProd ? 'production' : 'development'}) running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
