import type { Express } from "express";
import { createServer, type Server } from "http";
import { chatTurnSchema, evaluateSessionSchema } from "../shared/schema";
import { getBrandAgentResponse } from "./agents/brand-agent";
import { getCareerAgentResponse } from "./agents/career-agent";
import { evaluateSession } from "./agents/evaluator";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/chat/turn", async (req, res) => {
    try {
      const parsed = chatTurnSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request body", errors: parsed.error.errors });
      }

      const { mode, personaId, message, conversationHistory } = parsed.data;

      let response: string;
      if (mode === "brand") {
        response = await getBrandAgentResponse({ personaId, message, conversationHistory });
      } else {
        response = await getCareerAgentResponse({ personaId, message, conversationHistory });
      }

      return res.json({ response, mode, personaId });
    } catch (error: any) {
      console.error("Chat turn error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/evaluate/session", async (req, res) => {
    try {
      const parsed = evaluateSessionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid request body", errors: parsed.error.errors });
      }

      const result = await evaluateSession(parsed.data);
      return res.json(result);
    } catch (error: any) {
      console.error("Evaluate session error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
