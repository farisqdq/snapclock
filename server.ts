import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limit for base64 images
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const timesheetSchema: Schema = {
  type: Type.ARRAY,
  description: "A list of time entries extracted from the timesheet.",
  items: {
    type: Type.OBJECT,
    properties: {
      date: {
        type: Type.STRING,
        description: "The date of the time punch in YYYY-MM-DD format. If only day of week is given, infer the recent date or return null if impossible."
      },
      clockIn: {
        type: Type.STRING,
        description: "The clock-in time in 24-hour format HH:MM, or null if not present."
      },
      clockOut: {
        type: Type.STRING,
        description: "The clock-out time in 24-hour format HH:MM, or null if not present."
      }
    },
    required: ["date"]
  }
};

app.post('/api/scan-timesheet', async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    
    if (!imageBase64) {
      return res.status(400).json({ error: "Missing image base64 data" });
    }

    // Extract mime type and base64 data from the data URL
    const matches = imageBase64.match(/^data:([^;]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ error: "Invalid image format" });
    }
    
    const mimeType = matches[1];
    const data = matches[2];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: "Extract all the clock-in and clock-out times from this timesheet. Return a JSON array." },
            {
              inlineData: {
                mimeType,
                data
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: timesheetSchema,
        temperature: 0.1
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response from Gemini");
    }

    const parsed = JSON.parse(resultText);
    res.json({ entries: parsed });

  } catch (error: any) {
    console.error("Error scanning timesheet:", error);
    res.status(500).json({ error: error.message || "Failed to parse timesheet" });
  }
});

import { db } from './src/db';
import { users, punches } from './src/db/schema';
import { eq, desc } from 'drizzle-orm';

app.post('/api/users', async (req, res) => {
  try {
    const { uid, email, displayName, role, employerId } = req.body;
    await db.insert(users).values({ uid, email, displayName, role, employerId }).onConflictDoUpdate({
      target: users.uid,
      set: { email, displayName, role, employerId }
    });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/users/:uid', async (req, res) => {
  try {
    const user = await db.query.users.findFirst({
      where: eq(users.uid, req.params.uid)
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/punches', async (req, res) => {
  try {
    const { uid, employerId, type, timestamp, photoDataUrl, isManualTime } = req.body;
    await db.insert(punches).values({
      uid, employerId, type, timestamp: new Date(timestamp), photoDataUrl, isManualTime
    });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/punches/employee/:uid', async (req, res) => {
  try {
    const p = await db.query.punches.findMany({
      where: eq(punches.uid, req.params.uid),
      orderBy: [desc(punches.timestamp)]
    });
    // Convert dates back to timestamps for client compatibility
    res.json(p.map(x => ({ ...x, timestamp: x.timestamp.getTime() })));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/punches/employer/:employerId', async (req, res) => {
  try {
    const p = await db.query.punches.findMany({
      where: eq(punches.employerId, req.params.employerId),
      orderBy: [desc(punches.timestamp)]
    });
    res.json(p.map(x => ({ ...x, timestamp: x.timestamp.getTime() })));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/punches/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const targetPunch = await db.query.punches.findFirst({
      where: eq(punches.id, id)
    });
    
    if (!targetPunch) {
      return res.status(404).json({ error: 'Punch not found' });
    }
    
    // Delete the target punch
    await db.delete(punches).where(eq(punches.id, id));
    
    // If it was a clock-in, also delete the corresponding clock-out
    if (targetPunch.type === 'in') {
      const nextPunch = await db.query.punches.findFirst({
        where: (punches, { and, eq, gt }) => and(
          eq(punches.uid, targetPunch.uid),
          gt(punches.timestamp, targetPunch.timestamp)
        ),
        orderBy: (punches, { asc }) => [asc(punches.timestamp)]
      });
      
      if (nextPunch && nextPunch.type === 'out') {
        await db.delete(punches).where(eq(punches.id, nextPunch.id));
      }
    }
    
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

async function startServer() {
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
