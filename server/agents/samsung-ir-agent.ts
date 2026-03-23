import OpenAI from "openai";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface SamsungIRChatContext {
  personaId: string;
  message: string;
  conversationHistory: { role: string; content: string }[];
}

function loadFile(filename: string): string | null {
  const filePath = path.join(__dirname, "..", "data", filename);
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      console.log(`[SamsungIR] Loaded ${filename}: ${content.length} chars`);
      return content;
    }
  } catch {
    console.log(`[SamsungIR] Failed to load ${filename}`);
  }
  return null;
}

let cachedSystemPrompt: string | null = null;
let cachedKnowledge: string | null = null;
let cachedDate: string | null = null;

function getSystemPrompt(): string {
  const now = new Date();
  const currentDate = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;

  if (!cachedSystemPrompt || cachedDate !== currentDate) {
    let raw = loadFile("samsung_ir_system_prompt.md") || "";
    raw = raw.replace(/\{\{current_date\}\}/g, currentDate);
    cachedSystemPrompt = raw;
    cachedDate = currentDate;
  }
  return cachedSystemPrompt;
}

function getKnowledge(): string | null {
  if (cachedKnowledge === null) {
    cachedKnowledge = loadFile("samsung_ir_rag_knowledge.md");
  }
  return cachedKnowledge;
}

export function clearSamsungIRCache() {
  cachedSystemPrompt = null;
  cachedKnowledge = null;
  cachedDate = null;
}

export function saveSamsungIRFile(type: "system_prompt" | "rag_knowledge", content: string) {
  const filename = type === "system_prompt" ? "samsung_ir_system_prompt.md" : "samsung_ir_rag_knowledge.md";
  const filePath = path.join(__dirname, "..", "data", filename);
  fs.writeFileSync(filePath, content, "utf-8");
  console.log(`[SamsungIR] Saved ${filename}: ${content.length} chars`);
  clearSamsungIRCache();
}

export function getSamsungIRAgentContext() {
  const knowledge = getKnowledge();
  return {
    system_prompt: getSystemPrompt(),
    rag_knowledge_loaded: knowledge ? "samsung_ir_rag_knowledge.md" : null,
    rag_knowledge_chars: knowledge ? knowledge.length : 0,
  };
}

export async function getSamsungIRResponse(ctx: SamsungIRChatContext): Promise<string> {
  const systemPrompt = getSystemPrompt();
  const knowledge = getKnowledge();

  const recentHistory = ctx.conversationHistory.slice(-12);

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: systemPrompt },
  ];

  if (knowledge) {
    messages.push({
      role: "system",
      content: `[RAG 지식체계 — 삼성전자 IR AI 지식 사전]\n\n${knowledge}`,
    });
  }

  for (const turn of recentHistory) {
    if (turn.role === "client") {
      messages.push({ role: "user", content: turn.content });
    } else if (turn.role === "atlas") {
      messages.push({ role: "assistant", content: turn.content });
    }
  }

  messages.push({ role: "user", content: ctx.message });

  const roleSequence = messages.map((m) => m.role[0]).join(",");
  const payloadSize = messages.reduce((acc, m) => acc + (typeof m.content === "string" ? m.content.length : 0), 0);
  console.log(
    `[SamsungIR] PRE-FLIGHT: model=gpt-4o-mini, messages=${messages.length}, payload=${payloadSize} chars, roles=[${roleSequence}], history=${ctx.conversationHistory.length}→${recentHistory.length}, KB=${knowledge ? "loaded" : "none"}`
  );

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    temperature: 0,
    max_tokens: 800,
  });

  const reply = response.choices[0]?.message?.content || "";
  console.log(`[SamsungIR] Response: ${reply.substring(0, 100)}`);
  return reply;
}
