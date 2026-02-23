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

      const { mode, brand, personaId, conversationHistory } = parsed.data;

      console.log("[ChatTurn] Starting turn - mode:", mode, "brand:", brand, "persona:", personaId, "history:", conversationHistory.length, "messages");

      const clientMessage = await getClientAgentResponse({
        mode,
        brand: brand || "blackyak",
        personaId,
        conversationHistory,
      });

      console.log("[ChatTurn] Client message generated:", clientMessage.substring(0, 80));

      const updatedHistory = [
        ...conversationHistory,
        { role: "client" as const, content: clientMessage },
      ];

      let atlasMessage: string;
      if (mode === "brand") {
        atlasMessage = await getBrandAtlasResponse({
          brand: brand || "blackyak",
          personaId,
          message: clientMessage,
          conversationHistory: updatedHistory,
        });
      } else {
        atlasMessage = await getCareerAtlasResponse({
          personaId,
          message: clientMessage,
          conversationHistory: updatedHistory,
        });
      }

      console.log("[ChatTurn] Atlas message generated:", atlasMessage.substring(0, 80));

      return res.json({
        client_message: clientMessage,
        atlas_message: atlasMessage,
      });
    } catch (error: any) {
      console.error("[ChatTurn] Error:", error.message || error);
      return res.status(500).json({ message: error.message || "Internal server error" });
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
