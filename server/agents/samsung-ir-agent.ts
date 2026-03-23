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

  const recentHistory = ctx.conversationHistory.slice(-20);

  const combinedSystem = knowledge
    ? `${systemPrompt}\n\n---\n\n# RAG 지식체계\n\n${knowledge}`
    : systemPrompt;

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: combinedSystem },
  ];

  for (const turn of recentHistory) {
    if (turn.role === "client") {
      messages.push({ role: "user", content: turn.content });
    } else if (turn.role === "atlas") {
      messages.push({ role: "assistant", content: turn.content });
    }
  }

  messages.push({ role: "user", content: ctx.message });

  const payloadSize = messages.reduce((acc, m) => acc + (typeof m.content === "string" ? m.content.length : 0), 0);
  console.log(
    `[SamsungIR] PRE-FLIGHT: model=o4-mini, messages=${messages.length}, payload=${payloadSize} chars, history=${ctx.conversationHistory.length}→${recentHistory.length}, KB=${knowledge ? "loaded" : "none"}`
  );

  const response = await openai.chat.completions.create({
    model: "o4-mini",
    messages,
    max_completion_tokens: 4096,
  });

  const choice = response.choices[0];
  console.log(`[SamsungIR] finish_reason=${choice?.finish_reason}, content_length=${choice?.message?.content?.length ?? "null"}`);
  const reply = choice?.message?.content || "";
  if (!reply) {
    console.log(`[SamsungIR] WARNING: empty content. Full choice: ${JSON.stringify(choice)}`);
  }
  console.log(`[SamsungIR] Response: ${reply.substring(0, 100)}`);
  return reply;
}
