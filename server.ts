import { config as loadEnv } from "dotenv";
import express from "express";
import path, { resolve } from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Load .env.local first, then .env (dotenv does not read .env.local by default)
loadEnv({ path: resolve(process.cwd(), ".env.local") });
loadEnv({ path: resolve(process.cwd(), ".env") });

const geminiApiKey = process.env.GEMINI_API_KEY?.replace(/^["']|["']$/g, "").trim();

if (!geminiApiKey) {
  console.error(
    "Missing GEMINI_API_KEY. Add it to .env (see .env.example) and restart: npm run dev"
  );
}

const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API constraints for Gemini
  app.post("/api/generate-itinerary", async (req, res) => {
    if (!ai) {
      return res.status(500).json({
        error:
          "GEMINI_API_KEY is not set. Add your key to .env and restart the server (npm run dev). Get a key at https://aistudio.google.com/apikey",
      });
    }

    try {
      const { destination, budget, duration, preferences, companions } = req.body;
      
      const prompt = `Create a travel itinerary for ${destination} for ${duration} days.
      Budget level: ${budget}.
      Travel companions: ${companions}.
      Preferences: ${preferences.join(", ")}.
      
      Please provide a realistic day-by-day plan with recommended hotels (at least 2 options), tourist attraction suggestions, and a budget breakdown estimate.
      IMPORTANT: Present all costs and currency values in Indian Rupees (INR / ₹) as the default currency.`;

      let response;
      let attempt = 0;
      const maxRetries = 3;

      while (attempt < maxRetries) {
        try {
          response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  hotels: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        description: { type: Type.STRING },
                        estimatedCostPerNight: { type: Type.STRING }
                      },
                      required: ["name", "description", "estimatedCostPerNight"]
                    }
                  },
                  itinerary: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        day: { type: Type.NUMBER },
                        title: { type: Type.STRING },
                        activities: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              time: { type: Type.STRING },
                              activity: { type: Type.STRING },
                              locationName: { type: Type.STRING },
                              costEstimate: { type: Type.STRING }
                            },
                            required: ["time", "activity", "locationName", "costEstimate"]
                          }
                        }
                      },
                      required: ["day", "title", "activities"]
                    }
                  },
                  budgetBreakdown: {
                    type: Type.OBJECT,
                    properties: {
                      accommodation: { type: Type.STRING },
                      food: { type: Type.STRING },
                      activities: { type: Type.STRING },
                      transportation: { type: Type.STRING },
                      totalEstimated: { type: Type.STRING }
                    },
                    required: ["accommodation", "food", "activities", "transportation", "totalEstimated"]
                  }
                },
                required: ["hotels", "itinerary", "budgetBreakdown"]
              }
            }
          });
          break; // Success
        } catch (error: any) {
          attempt++;
          const isRetryable = error.status === 503 || error.status === 'UNAVAILABLE' || error.message?.includes('503') || error.message?.includes('UNAVAILABLE') || error.message?.includes('429');
          if (attempt >= maxRetries || !isRetryable) {
            throw error;
          }
          console.warn(`Attempt ${attempt} failed. Retrying in 2.5s...`);
          await new Promise(resolve => setTimeout(resolve, 2500));
        }
      }

      const data = JSON.parse(response!.text.trim());
      res.json(data);
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || "Failed to generate itinerary" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
