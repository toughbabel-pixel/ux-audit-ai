import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import OpenAI from 'openai';
import PDFDocument from 'pdfkit';
import { z } from 'zod';

const app = express();
const port = process.env.PORT || 3001;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

const analysisSchema = z.object({
  usabilityIssues: z.array(z.string()),
  accessibilityIssues: z.array(z.string()),
  layoutProblems: z.array(z.string()),
  improvementSuggestions: z.array(z.string())
});

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/analyze', upload.single('screenshot'), async (req, res) => {
  if (!openai) {
    return res.status(500).send('OPENAI_API_KEY is not configured.');
  }

  if (!req.file) {
    return res.status(400).send('No screenshot uploaded.');
  }

  try {
    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype || 'image/png';

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are a senior UX auditor. Respond in JSON with keys usabilityIssues, accessibilityIssues, layoutProblems, improvementSuggestions. Each key must contain an array of concise bullet strings.'
        },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Analyze this UI screenshot and return practical findings for a production product team.'
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`
              }
            }
          ]
        }
      ]
    });

    const raw = response.choices[0]?.message?.content;
    if (!raw) {
      return res.status(502).send('Model returned an empty response.');
    }

    const parsed = analysisSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return res.status(502).send('Model response did not match expected format.');
    }

    return res.json(parsed.data);
  } catch (error) {
    console.error(error);
    return res.status(500).send('Failed to run UX analysis.');
  }
});

app.post('/api/export-pdf', (req, res) => {
  const parsed = analysisSchema.safeParse(req.body.analysis);
  if (!parsed.success) {
    return res.status(400).send('Invalid analysis payload.');
  }

  const fileName = typeof req.body.fileName === 'string' ? req.body.fileName : 'uploaded-screenshot';

  const doc = new PDFDocument({ margin: 48 });
  const safeName = fileName.replace(/[^a-zA-Z0-9-_.]/g, '_');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="ux-audit-${safeName}.pdf"`);

  doc.pipe(res);
  doc.fontSize(20).text('UX Audit AI Report', { underline: true });
  doc.moveDown(0.5);
  doc.fontSize(11).text(`Source image: ${fileName}`);
  doc.moveDown(1);

  const blocks = [
    ['Usability Issues', parsed.data.usabilityIssues],
    ['Accessibility Issues', parsed.data.accessibilityIssues],
    ['Layout Problems', parsed.data.layoutProblems],
    ['Improvement Suggestions', parsed.data.improvementSuggestions]
  ];

  blocks.forEach(([title, items]) => {
    doc.fontSize(14).fillColor('#0f172a').text(title);
    doc.moveDown(0.4);
    doc.fontSize(11).fillColor('#111827');

    if (!items.length) {
      doc.text('• No issues reported.');
    } else {
      items.forEach((item) => {
        doc.text(`• ${item}`);
      });
    }

    doc.moveDown(0.8);
  });

  doc.end();
});

app.listen(port, () => {
  console.log(`UX Audit AI server listening on port ${port}`);
});
