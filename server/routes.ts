import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import OpenAI from "openai";
import {
  chatTurnSchema,
  evaluateSessionSchema,
  createSessionSchema,
  updateMessagesSchema,
  evaluationResultSchema,
  type AgentMode,
  type BrandType,
} from "../shared/schema";
import { getClientAgentResponse } from "./agents/client-agent";
import {
  getBrandAtlasResponse,
  getBrandAgentContext,
} from "./agents/brand-agent";
import {
  getCareerAtlasResponse,
  getCareerAgentContext,
} from "./agents/career-agent";
import {
  getCLevelAtlasResponse,
  getCLevelAgentContext,
  saveCLevelFile,
} from "./agents/clevel-agent";
import {
  getConferenceAtlasResponse,
  getConferenceAgentContext,
  saveConferenceFile,
} from "./agents/conference-agent";
import {
  getSamsungIRResponse,
  getSamsungIRAgentContext,
  saveSamsungIRFile,
} from "./agents/samsung-ir-agent";
import {
  getNamyeongdongResponse,
  getNamyeongdongAgentContext,
} from "./agents/namyeongdong-agent";
import {
  getStockPrice,
  getMarketCap,
  getForeignTrading,
} from "./tools/samsung-ir-tools";
import { evaluateSession } from "./agents/evaluator";
import { storage } from "./storage";
import {
  synthesizeSpeech,
  synthesizeSpeechStream,
  getVoiceIdForRole,
} from "./tts/elevenlabs";
import { getLatestLessons } from "./memory/lessons-store";

const sttUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

let stockSummaryCache: {
  data: Record<string, string>;
  timestamp: number;
} | null = null;
const STOCK_SUMMARY_CACHE_MS = 5 * 60 * 1000;
const sttOpenai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});
const ALLOWED_STT_MIMES = new Set([
  "audio/webm",
  "audio/mp4",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/x-wav",
  "application/octet-stream",
]);

async function generateDynamicGreeting(
  mode: AgentMode,
  brand: BrandType,
): Promise<string> {
  const greetingInstruction =
    "첫 인사를 건네세요. 자신의 역할을 간단히 소개하고, 상대방이 어떤 도움을 받을 수 있는지 자연스럽게 안내해 주세요.";

  if (mode === "conference") {
    return "안녕하세요. 환경재단과 매일경제가 주최하는 제1기 AI 리더십 과정 AI 비서입니다. 커리큘럼, 교수진, 중국 현장 워크숍 등 궁금하신 사항을 편하게 말씀해 주십시오. [CARD:card_main]";
  }

  if (mode === "samsung-ir") {
    return "안녕하세요, 삼성전자 투자자관계 담당 아틀라스입니다. 궁금하신 사항을 말씀해 주시면 안내드리겠습니다.";
  }

  if (mode === "namyeongdong") {
    return "안녕하세요! 저는 AI 아틀라스입니다. 남영동의 맛있는 식당을 찾아드릴게요. 어떤 음식을 찾고 계세요?";
  }

  try {
    if (mode === "brand") {
      return await getBrandAtlasResponse({
        brand,
        personaId: "greeting",
        message: greetingInstruction,
        conversationHistory: [],
      });
    } else if (mode === "clevel") {
      return await getCLevelAtlasResponse({
        personaId: "greeting",
        message: greetingInstruction,
        conversationHistory: [],
      });
    } else {
      return await getCareerAtlasResponse({
        personaId: "greeting",
        message: greetingInstruction,
        conversationHistory: [],
      });
    }
  } catch (error: any) {
    console.warn(
      "[Greeting] Dynamic greeting failed, using fallback:",
      error.message,
    );
    if (mode === "brand") {
      return brand === "kaim"
        ? "안녕하세요. AI 건강 상담 도우미입니다. 궁금하신 점이 있으시면 편하게 말씀해 주세요."
        : brand === "kleannara"
          ? "안녕하세요! 깨끗한나라 AI 상담사입니다. 어떤 점을 도와드릴까요?"
          : "안녕하세요! 블랙야크 AI 브랜드 매니저입니다. 오늘 어떤 제품을 찾아오셨나요?";
    }
    if (mode === "clevel") {
      return "안녕하세요. AI 전략 참모입니다. 어떤 사안에 대해 보고드릴까요?";
    }
    return "안녕하세요. AI 커리어 상담사입니다. 커리어 고민에 대해 편하게 말씀해 주세요.";
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  app.post("/api/chat/turn", async (req, res) => {
    try {
      const parsed = chatTurnSchema.safeParse(req.body);
      if (!parsed.success) {
        return res
          .status(400)
          .json({
            message: "Invalid request body",
            errors: parsed.error.errors,
          });
      }

      const { mode, brand, personaId, conversationHistory, user_message } =
        parsed.data;
      const effectiveBrand = brand || "blackyak";

      console.log(
        "[ChatTurn] Starting turn - mode:",
        mode,
        "brand:",
        effectiveBrand,
        "persona:",
        personaId,
        "history:",
        conversationHistory.length,
        "messages",
        "user_message:",
        user_message ? "present" : "none",
      );

      if (conversationHistory.length === 0) {
        const greeting = await generateDynamicGreeting(mode, effectiveBrand);
        console.log(
          "[ChatTurn] First turn - returning dynamic greeting:",
          greeting.substring(0, 80),
        );
        return res.json({
          client_message: null,
          atlas_message: greeting,
        });
      }

      let clientMessage: string;

      if (user_message) {
        console.log(
          "[ChatTurn] Manual mode - using user_message as client message:",
          user_message.substring(0, 80),
        );
        clientMessage = user_message;
      } else {
        clientMessage = await getClientAgentResponse({
          mode,
          brand: effectiveBrand,
          personaId: personaId || "unknown",
          conversationHistory,
        });
        console.log(
          "[ChatTurn] Auto mode - Client message generated:",
          clientMessage.substring(0, 80),
        );
      }

      const updatedHistory = [
        ...conversationHistory,
        { role: "client" as const, content: clientMessage },
      ];

      let atlasMessage: string;
      let functionCalling = false;
      let irCharts: import("./agents/samsung-ir-agent").ChartData[] = [];
      let mapMarkers: import("./tools/namyeongdong-tools").MapMarker[] | null = null;

      if (mode === "brand") {
        atlasMessage = await getBrandAtlasResponse({
          brand: effectiveBrand,
          personaId: personaId || "manual",
          message: clientMessage,
          conversationHistory: updatedHistory,
        });
      } else if (mode === "clevel") {
        atlasMessage = await getCLevelAtlasResponse({
          personaId: personaId || "manual",
          message: clientMessage,
          conversationHistory: updatedHistory,
        });
      } else if (mode === "conference") {
        atlasMessage = await getConferenceAtlasResponse({
          personaId: personaId || "manual",
          message: clientMessage,
          conversationHistory: updatedHistory,
        });
      } else if (mode === "samsung-ir") {
        const irResult = await getSamsungIRResponse({
          personaId: personaId || "manual",
          message: clientMessage,
          conversationHistory: updatedHistory,
        });
        atlasMessage = irResult.reply;
        functionCalling = irResult.usedFunctionCalling;
        irCharts = irResult.charts;
      } else if (mode === "namyeongdong") {
        const ndResult = await getNamyeongdongResponse({
          personaId: personaId || "manual",
          message: clientMessage,
          conversationHistory: updatedHistory,
        });
        atlasMessage = ndResult.reply;
        functionCalling = ndResult.usedToolUse;
        mapMarkers = ndResult.markers;
      } else {
        atlasMessage = await getCareerAtlasResponse({
          personaId: personaId || "manual",
          message: clientMessage,
          conversationHistory: updatedHistory,
        });
      }

      console.log(
        "[ChatTurn] Atlas message generated:",
        atlasMessage.substring(0, 80),
        functionCalling ? "[FUNCTION_CALLING]" : "",
      );

      return res.json({
        client_message: clientMessage,
        atlas_message: atlasMessage,
        function_calling: functionCalling,
        charts: irCharts,
        markers: mapMarkers,
      });
    } catch (error: any) {
      console.error("[ChatTurn] Error:", error.message || error);
      return res
        .status(500)
        .json({ message: error.message || "Internal server error" });
    }
  });

  app.post("/api/tts", async (req, res) => {
    try {
      const { text, voiceId, role } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ message: "text is required" });
      }

      if (text.length > 1000) {
        return res
          .status(400)
          .json({ message: "text exceeds 1000 character limit" });
      }

      const cleanedText = text
        .trim()
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        .replace(/__([^_]+)__/g, "$1")
        .replace(/_([^_]+)_/g, "$1")
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/```[\s\S]*?```/g, "")
        .replace(/^>\s+/gm, "")
        .replace(/^---+$/gm, "")
        .replace(/([가-힣])\([A-Za-z\s]+\)/g, "$1")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      const resolvedVoiceId = voiceId || getVoiceIdForRole(role);
      const audioBuffer = await synthesizeSpeech(cleanedText, resolvedVoiceId);

      res.set({
        "Content-Type": "audio/mpeg",
        "Content-Length": audioBuffer.length.toString(),
        "Cache-Control": "no-cache",
      });
      return res.send(audioBuffer);
    } catch (error: any) {
      console.error("[TTS] Error:", error.message || error);
      return res
        .status(500)
        .json({ message: error.message || "TTS synthesis failed" });
    }
  });

  app.post("/api/tts/stream", async (req, res) => {
    try {
      const { text, voiceId, role } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({ message: "text is required" });
      }

      const cleanedText = text
        .trim()
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        .replace(/__([^_]+)__/g, "$1")
        .replace(/_([^_]+)_/g, "$1")
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/```[\s\S]*?```/g, "")
        .replace(/^>\s+/gm, "")
        .replace(/^---+$/gm, "")
        .replace(/([가-힣])\([A-Za-z\s]+\)/g, "$1")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      const resolvedVoiceId = voiceId || getVoiceIdForRole(role);
      const { body, contentType } = await synthesizeSpeechStream(
        cleanedText,
        resolvedVoiceId,
      );

      if (!body) {
        return res.status(500).json({ message: "No stream body received" });
      }

      res.set({
        "Content-Type": contentType,
        "Transfer-Encoding": "chunked",
        "Cache-Control": "no-cache",
      });

      const reader = (body as ReadableStream<Uint8Array>).getReader();
      const pump = async () => {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) res.write(Buffer.from(value));
        }
        res.end();
      };
      await pump();
    } catch (error: any) {
      console.error("[TTS-Stream] Error:", error.message || error);
      if (!res.headersSent) {
        return res
          .status(500)
          .json({ message: error.message || "TTS streaming failed" });
      }
      res.end();
    }
  });

  app.post("/api/stt", sttUpload.single("audio"), async (req, res) => {
    try {
      const file = (req as any).file;
      if (!file || !file.buffer || file.buffer.length === 0) {
        return res.status(400).json({ message: "오디오 파일이 없습니다." });
      }

      const mime = (file.mimetype || "").split(";")[0].trim();
      if (!ALLOWED_STT_MIMES.has(mime)) {
        return res
          .status(400)
          .json({ message: `지원하지 않는 오디오 형식입니다: ${mime}` });
      }

      const ext = mime.includes("mp4")
        ? "mp4"
        : mime.includes("wav") || mime.includes("x-wav")
          ? "wav"
          : mime.includes("ogg")
            ? "ogg"
            : mime.includes("mpeg")
              ? "mp3"
              : "webm";
      const audioFile = new File([file.buffer], `recording.${ext}`, {
        type: mime,
      });

      const transcription = await sttOpenai.audio.transcriptions.create({
        model: "gpt-4o-mini-transcribe",
        file: audioFile,
        language: "ko",
      });

      return res.json({ text: transcription.text || "" });
    } catch (error: any) {
      console.error("[STT] Error:", error.message || error);
      if (
        error.message?.includes("model") ||
        error.code === "model_not_found"
      ) {
        try {
          const file = (req as any).file;
          const mime = (file.mimetype || "").split(";")[0].trim();
          const ext = mime.includes("mp4") ? "mp4" : "webm";
          const audioFile = new File([file.buffer], `recording.${ext}`, {
            type: mime,
          });
          const transcription = await sttOpenai.audio.transcriptions.create({
            model: "whisper-1",
            file: audioFile,
            language: "ko",
          });
          return res.json({ text: transcription.text || "" });
        } catch (fallbackErr: any) {
          console.error("[STT] Whisper fallback error:", fallbackErr.message);
          return res.status(500).json({ message: "음성 변환에 실패했습니다." });
        }
      }
      return res
        .status(500)
        .json({ message: error.message || "음성 변환에 실패했습니다." });
    }
  });

  app.post("/api/evaluate/session", async (req, res) => {
    try {
      const parsed = evaluateSessionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res
          .status(400)
          .json({
            message: "Invalid request body",
            errors: parsed.error.errors,
          });
      }

      const result = await evaluateSession(parsed.data);
      return res.json(result);
    } catch (error: any) {
      console.error("Evaluate session error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/sessions", async (_req, res) => {
    try {
      const list = await storage.listSessions();
      return res.json(list);
    } catch (error: any) {
      console.error("[Sessions] List error:", error.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id))
        return res.status(400).json({ message: "Invalid session ID" });
      const session = await storage.getSession(id);
      if (!session)
        return res.status(404).json({ message: "Session not found" });
      return res.json(session);
    } catch (error: any) {
      console.error("[Sessions] Get error:", error.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/sessions", async (req, res) => {
    try {
      const parsed = createSessionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res
          .status(400)
          .json({
            message: "Invalid request body",
            errors: parsed.error.errors,
          });
      }
      const data = parsed.data;
      const session = await storage.createSession({
        mode: data.mode,
        brand: data.brand ?? null,
        chatMode: data.chatMode,
        personaId: data.personaId ?? null,
        personaName: data.personaName ?? null,
        messages: data.messages,
        messageCount: data.messageCount ?? data.messages.length,
      });
      return res.json(session);
    } catch (error: any) {
      console.error("[Sessions] Create error:", error.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/sessions/:id/messages", async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id))
        return res.status(400).json({ message: "Invalid session ID" });
      const parsed = updateMessagesSchema.safeParse(req.body);
      if (!parsed.success) {
        return res
          .status(400)
          .json({
            message: "Invalid request body",
            errors: parsed.error.errors,
          });
      }
      await storage.updateSessionMessages(id, parsed.data.messages);
      return res.json({ success: true });
    } catch (error: any) {
      console.error("[Sessions] Update messages error:", error.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/sessions/:id/evaluation", async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id))
        return res.status(400).json({ message: "Invalid session ID" });
      const parsed = evaluationResultSchema.safeParse(req.body);
      if (!parsed.success) {
        return res
          .status(400)
          .json({
            message: "Invalid request body",
            errors: parsed.error.errors,
          });
      }
      await storage.updateSessionEvaluation(id, parsed.data);
      return res.json({ success: true });
    } catch (error: any) {
      console.error("[Sessions] Update evaluation error:", error.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/agent-context", (req, res) => {
    try {
      const mode = (req.query.mode as AgentMode) || "brand";
      const brand = (req.query.brand as BrandType) || "blackyak";

      if (mode === "brand") {
        const ctx = getBrandAgentContext(brand);
        return res.json(ctx);
      } else if (mode === "clevel") {
        const ctx = getCLevelAgentContext();
        return res.json(ctx);
      } else if (mode === "conference") {
        const ctx = getConferenceAgentContext();
        return res.json(ctx);
      } else if (mode === "samsung-ir") {
        const ctx = getSamsungIRAgentContext();
        return res.json(ctx);
      } else {
        const ctx = getCareerAgentContext();
        return res.json(ctx);
      }
    } catch (error: any) {
      console.error("[AgentContext] Get error:", error.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/agent-context", (req, res) => {
    try {
      const { mode, type, content } = req.body;
      if (mode !== "clevel" && mode !== "conference" && mode !== "samsung-ir") {
        return res
          .status(400)
          .json({
            message:
              "Only clevel, conference, and samsung-ir mode editing is supported",
          });
      }
      if (type !== "system_prompt" && type !== "rag_knowledge") {
        return res
          .status(400)
          .json({
            message: "Invalid type. Must be system_prompt or rag_knowledge",
          });
      }
      if (typeof content !== "string" || content.trim().length === 0) {
        return res.status(400).json({ message: "Content cannot be empty" });
      }
      if (content.length > 500000) {
        return res
          .status(400)
          .json({ message: "Content too large (max 500KB)" });
      }
      if (mode === "conference") {
        saveConferenceFile(type, content);
      } else if (mode === "samsung-ir") {
        saveSamsungIRFile(type, content);
      } else {
        saveCLevelFile(type, content);
      }
      return res.json({ success: true });
    } catch (error: any) {
      console.error("[AgentContext] Save error:", error.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/lessons", (req, res) => {
    try {
      const mode = (req.query.mode as AgentMode) || "brand";
      const brand = req.query.brand as BrandType | undefined;
      const count = parseInt(req.query.count as string) || 10;
      const lessons = getLatestLessons(mode, brand, count);
      return res.json(lessons);
    } catch (error: any) {
      console.error("[Lessons] Get error:", error.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/kakao-map-key", (_req, res) => {
    const key = process.env.KAKAO_JS_KEY || "";
    res.json({ key });
  });

  app.get("/api/kakao-map", (req, res) => {
    const markersParam = req.query.markers as string || "[]";

    const html = `<!DOCTYPE html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>*{margin:0;padding:0;box-sizing:border-box}html,body,#map{width:100%;height:100%;overflow:hidden}</style>
</head><body>
<div id="map"></div>
<script>
var markers=${markersParam};
if(markers&&markers.length){
  var map=L.map('map',{zoomControl:false,attributionControl:false});
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(map);
  L.control.zoom({position:'bottomright'}).addTo(map);
  var group=[];
  markers.forEach(function(m,i){
    var icon=L.divIcon({className:'',html:'<div style="background:#FF7043;color:#fff;font-size:11px;font-weight:700;padding:2px 7px;border-radius:10px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);border:2px solid #fff;text-align:center;">'+(i+1)+'</div>',iconSize:[24,24],iconAnchor:[12,12]});
    var mk=L.marker([m.lat,m.lng],{icon:icon}).addTo(map);
    mk.bindTooltip(m.name,{permanent:true,direction:'top',offset:[0,-14],className:'custom-tip'});
    if(m.place_url)mk.on('click',function(){window.open(m.place_url,'_blank');});
    group.push(mk);
  });
  var fg=L.featureGroup(group);
  map.fitBounds(fg.getBounds().pad(0.15));
}else{
  document.getElementById('map').innerHTML='<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#999;font-size:13px;">검색 결과 없음</div>';
}
</script>
<style>.custom-tip{background:#fff;border:1px solid #ddd;border-radius:6px;padding:2px 6px;font-size:10px;font-weight:600;color:#333;box-shadow:0 1px 4px rgba(0,0,0,0.1)}.custom-tip::before{border-top-color:#ddd}</style>
</body></html>`;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.send(html);
  });

  app.get("/api/stock-summary", async (req, res) => {
    try {
      if (
        stockSummaryCache &&
        Date.now() - stockSummaryCache.timestamp < STOCK_SUMMARY_CACHE_MS
      ) {
        return res.json(stockSummaryCache.data);
      }
      const [price, cap, foreign] = await Promise.all([
        getStockPrice("005930"),
        getMarketCap("005930"),
        getForeignTrading("005930"),
      ]);
      if (price.error || cap.error) {
        return res.status(503).json({ error: "조회 불가" });
      }
      const cleanWs = (s: string) =>
        s
          .replace(/[\n\t\r]+\s*/g, " ")
          .replace(/\s{2,}/g, " ")
          .trim();
      const data: Record<string, string> = {
        current_price: price.current_price,
        change: price.change,
        change_rate: price.change_rate,
        market_cap: cleanWs(cap.market_cap),
        exhaustion_rate:
          foreign.exhaustion_rate && foreign.exhaustion_rate !== "조회 불가"
            ? foreign.exhaustion_rate
            : "",
        as_of: price.as_of,
        as_of_spoken: price.as_of_spoken ?? "",
        market_status: price.market_status ?? "",
      };
      stockSummaryCache = { data, timestamp: Date.now() };
      return res.json(data);
    } catch (error: any) {
      console.error("[StockSummary] Error:", error.message);
      return res.status(503).json({ error: "조회 불가" });
    }
  });

  app.delete("/api/sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id))
        return res.status(400).json({ message: "Invalid session ID" });
      await storage.deleteSession(id);
      return res.json({ success: true });
    } catch (error: any) {
      console.error("[Sessions] Delete error:", error.message);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
