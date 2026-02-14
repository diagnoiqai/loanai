import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register chat routes
  registerChatRoutes(app);

  // Register image routes
  registerImageRoutes(app);

  // Add more custom routes if needed

  return httpServer;
}
