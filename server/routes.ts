import type { Express } from "express";
import { createServer, type Server } from "http";
import { chatTurnSchema, evaluateSessionSchema } from "../shared/schema";
import { getClientAgentResponse } from "./agents/client-agent";
import { getBrandAtlasResponse } from "./agents/brand-agent";
import { getCareerAtlasResponse } from "./agents/career-agent";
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

      const { mode, personaId, conversationHistory } = parsed.data;

      const clientResponse = await getClientAgentResponse({
        mode,
        personaId,
        conversationHistory,
      });

      const updatedHistory = [
        ...conversationHistory,
        { role: "client" as const, content: clientResponse },
      ];

      let atlasResponse: string;
      if (mode === "brand") {
        atlasResponse = await getBrandAtlasResponse({
          personaId,
          message: clientResponse,
          conversationHistory: updatedHistory,
        });
      } else {
        atlasResponse = await getCareerAtlasResponse({
          personaId,
          message: clientResponse,
          conversationHistory: updatedHistory,
        });
      }

      return res.json({
        new_messages: [
          { role: "client", content: clientResponse },
          { role: "atlas", content: atlasResponse },
        ],
      });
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
