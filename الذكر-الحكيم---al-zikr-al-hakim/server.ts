import express from "express";
import path from "path";
import { getTafsirForVerse, getChatResponse } from "./services/geminiService.server";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parser middleware
  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.post("/api/tafsir", async (req, res) => {
    try {
      const { verseKey, verseText, language } = req.body;
      const tafsir = await getTafsirForVerse(verseKey, verseText, language);
      res.json({ tafsir });
    } catch (error: any) {
      console.error("API /api/tafsir error:", error);
      res.status(500).json({ error: error.message || "Failed to generate tafsir" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { history, message, language } = req.body;
      const responseText = await getChatResponse(history || [], message, language);
      res.json({ response: responseText });
    } catch (error: any) {
      console.error("API /api/chat error:", error);
      res.status(500).json({ error: error.message || "Failed to generate chat response" });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite dev middleware...");
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    
    // Serve static assets with cache control
    app.use(express.static(distPath, { maxAge: "1d" }));
    
    // SPA Wildcard fallback
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully bound and running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start application server:", err);
  process.exit(1);
});
