import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import morgan from "morgan";

export function createApp(serviceName: string) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));
  app.use(morgan("dev"));

  app.get("/health", (_req, res) => {
    res.json({ service: serviceName, status: "ok", timestamp: new Date().toISOString() });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(`[${serviceName}]`, err);
    res.status(500).json({ error: err.message || "Internal server error" });
  });

  return app;
}

export async function proxyJson(url: string, options?: RequestInit) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
}
