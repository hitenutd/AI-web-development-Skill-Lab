import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

interface HighlightInput {
  category?: string;
  title?: string;
  detail?: string;
}

interface VibeRequestBody {
  name?: string;
  semester?: string;
  subtitle?: string;
  highlights?: HighlightInput[];
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const app = express();
app.use(express.json({ limit: "64kb" }));

app.post("/api/generate-vibe", async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: "Gemini API key is not configured. Check the Settings > Secrets panel.",
      });
      return;
    }

    const body = (req.body ?? {}) as VibeRequestBody;
    const rawHighlights = Array.isArray(body.highlights) ? body.highlights : [];

    const cleanedHighlights = rawHighlights
      .slice(0, 5)
      .map((item, idx) => ({
        index: idx + 1,
        category:
          item.category === "song" || item.category === "achievement"
            ? item.category
            : "memory",
        title: typeof item.title === "string" ? item.title.trim().slice(0, 80) : "",
        detail: typeof item.detail === "string" ? item.detail.trim().slice(0, 100) : "",
      }))
      .filter((item) => item.title.length > 0);

    if (cleanedHighlights.length === 0) {
      res.status(400).json({
        error: "Add at least one highlight title before generating a semester vibe.",
      });
      return;
    }

    const name = typeof body.name === "string" ? body.name.trim().slice(0, 40) : "";
    const semester =
      typeof body.semester === "string" ? body.semester.trim().slice(0, 40) : "";
    const subtitle =
      typeof body.subtitle === "string" ? body.subtitle.trim().slice(0, 70) : "";

    const formattedList = cleanedHighlights
      .map((h) => {
        const note = h.detail ? ` — ${h.detail}` : "";
        return `${h.index}. [${h.category}] ${h.title}${note}`;
      })
      .join("\n");

    const prompt = [
      name ? `Student name: ${name}` : null,
      semester ? `Semester: ${semester}` : null,
      subtitle ? `Subtitle/Vibe note: ${subtitle}` : null,
      "Highlights:",
      formattedList,
    ]
      .filter(Boolean)
      .join("\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      store: false,
      system_instruction:
        "You write crisp, witty, warm editorial closing lines for a college semester recap card. Return JSON with exactly two fields: `badge` (a memorable 2 to 4 word title-case persona label, e.g., 'Late-Night Builder', 'Acoustic Rooftop Romantic', 'Quiet Deadline Sprinter', no quotes or emojis) and `tagline` (exactly one concise, specific sentence under 105 characters summarizing the semester energy, no hashtags, no emojis, warm and clever tone).",
      input: prompt,
      generation_config: {
        thinking_level: "low",
      },
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            badge: {
              type: "string",
              description: "A witty 2 to 4 word persona badge in title case.",
            },
            tagline: {
              type: "string",
              description: "One short closing sentence under 105 characters.",
            },
          },
          required: ["badge", "tagline"],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: "Could not generate a vibe right now. Please try again.",
      });
      return;
    }

    const parsed = JSON.parse(rawText) as { badge?: string; tagline?: string };
    const badge = typeof parsed.badge === "string" ? parsed.badge.trim().slice(0, 40) : "";
    const tagline =
      typeof parsed.tagline === "string" ? parsed.tagline.trim().slice(0, 120) : "";

    if (!badge || !tagline) {
      res.status(502).json({
        error: "Received an incomplete vibe response. Please try again.",
      });
      return;
    }

    res.json({ badge, tagline });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Error in /api/generate-vibe:", message);

    if (message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED") || message.includes("403")) {
      res.status(403).json({
        error: "API key permission error. Please check your key in Settings > Secrets.",
      });
      return;
    }

    if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
      res.status(429).json({
        error: "Rate limit reached. Please wait a moment and try again.",
      });
      return;
    }

    res.status(500).json({
      error: "Failed to generate semester vibe. Please try again.",
    });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Semester Wrapped server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
