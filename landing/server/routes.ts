import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(app: Express): Promise<Server> {
  // The landing page is static; no API routes are needed.
  const httpServer = createServer(app);

  return httpServer;
}
