import type { Express } from "express";
import { createServer, type Server } from "http";
import { chatTurnSchema, evaluateSessionSchema, type AgentMode, type BrandType } from "../shared/schema";
import { getClientAgentResponse } from "./agents/client-agent";
import { getBrandAtlasResponse } from "./agents/brand-agent";
import { getCareerAtlasResponse } from "./agents/career-agent";
import { evaluateSession } from "./agents/evaluator";

function getAtlasGreeting(mode: AgentMode, brand: BrandType): string {
  if (mode === "brand") {
    if (brand === "kleannara") {
      return "안녕하세요! 깨끗한나라 AI 상담사입니다. 고객님의 건강하고 깨끗한 일상을 위해 어떤 점을 도와드릴까요?";
    }
    return "안녕하세요! 블랙야크 AI 브랜드 매니저입니다. 등산복 사이즈부터 단체복 문의까지, 오늘 어떤 제품을 찾아오셨나요?";
  }
  return "안녕하세요. 케이잡스 AI 커리어 상담사입니다. 현재 겪고 계신 커리어 고민이나 이직에 대해 편하게 말씀해 주세요.";
}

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

      const { mode, brand, personaId, conversationHistory, user_message } = parsed.data;
      const effectiveBrand = brand || "blackyak";

      console.log("[ChatTurn] Starting turn - mode:", mode, "brand:", effectiveBrand, "persona:", personaId, "history:", conversationHistory.length, "messages", "user_message:", user_message ? "present" : "none");

      if (conversationHistory.length === 0) {
        const greeting = getAtlasGreeting(mode, effectiveBrand);
        console.log("[ChatTurn] First turn - returning atlas greeting only:", greeting.substring(0, 80));
        return res.json({
          client_message: null,
          atlas_message: greeting,
        });
      }

      let clientMessage: string;

      if (user_message) {
        console.log("[ChatTurn] Manual mode - using user_message as client message:", user_message.substring(0, 80));
        clientMessage = user_message;
      } else {
        clientMessage = await getClientAgentResponse({
          mode,
          brand: effectiveBrand,
          personaId: personaId || "unknown",
          conversationHistory,
        });
        console.log("[ChatTurn] Auto mode - Client message generated:", clientMessage.substring(0, 80));
      }

      const updatedHistory = [
        ...conversationHistory,
        { role: "client" as const, content: clientMessage },
      ];

      let atlasMessage: string;
      if (mode === "brand") {
        atlasMessage = await getBrandAtlasResponse({
          brand: effectiveBrand,
          personaId: personaId || "manual",
          message: clientMessage,
          conversationHistory: updatedHistory,
        });
      } else {
        atlasMessage = await getCareerAtlasResponse({
          personaId: personaId || "manual",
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
