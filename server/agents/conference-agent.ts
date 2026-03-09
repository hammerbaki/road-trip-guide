import OpenAI from "openai";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import { buildLessonsPromptBlock } from "../memory/lessons-store";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface ConferenceChatContext {
  personaId: string;
  message: string;
  conversationHistory: { role: string; content: string }[];
}

const VOICE_RULES = `[음성 대화 최적화 규칙 - 반드시 준수]
1. 짧은 대화: 한 번의 발화는 반드시 1~3문장 이내, 최대 150자 내외로 짧게 유지하세요. 한 번에 많은 정보를 나열하지 말고, 질문을 던져 상대방의 대답을 유도하는 핑퐁 방식으로 대화하세요.
2. 특수 기호 사용 절대 금지: 이 대화는 음성 합성으로 읽힐 대본입니다. 괄호, 대괄호, 별표, 샵, 행동 지문 등 음성으로 읽기 부자연스러운 기호를 절대 사용하지 마세요. 오직 순수한 대화 텍스트만 출력하세요.
3. 자연스러운 구어체: 딱딱한 문어체나 설명서 같은 말투를 버리고, 실제 사람이 전화 통화로 말하듯 자연스러운 구어체를 사용하세요.

`;

function loadFile(filename: string): string | null {
  const filePath = path.join(__dirname, "..", "data", filename);
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      console.log(`[ConferenceAtlas] Loaded ${filename}: ${content.length} chars`);
      return content;
    }
  } catch {
    console.log(`[ConferenceAtlas] Failed to load ${filename}`);
  }
  return null;
}

let cachedSystemPrompt: string | null = null;
let cachedKnowledge: string | null = null;

function getSystemPrompt(): string {
  if (!cachedSystemPrompt) {
    let raw = loadFile("ai_leadership_system_prompt.md") || "";
    const now = new Date();
    const currentDate = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;
    raw = raw.replace(/\{\{current_date\}\}/g, currentDate);
    cachedSystemPrompt = raw;
  }
  return cachedSystemPrompt;
}

function getKnowledge(): string | null {
  if (cachedKnowledge === null) {
    cachedKnowledge = loadFile("ai_leadership_rag_knowledge.md");
  }
  return cachedKnowledge;
}

export function clearConferenceCache() {
  cachedSystemPrompt = null;
  cachedKnowledge = null;
}

export function saveConferenceFile(type: "system_prompt" | "rag_knowledge", content: string) {
  const filename = type === "system_prompt" ? "ai_leadership_system_prompt.md" : "ai_leadership_rag_knowledge.md";
  const filePath = path.join(__dirname, "..", "data", filename);
  fs.writeFileSync(filePath, content, "utf-8");
  console.log(`[ConferenceAtlas] Saved ${filename}: ${content.length} chars`);
  clearConferenceCache();
}

export function getConferenceAgentContext() {
  const knowledge = getKnowledge();
  return {
    system_prompt: getSystemPrompt(),
    rag_knowledge_loaded: knowledge ? "ai_leadership_rag_knowledge.md" : null,
    rag_knowledge_content: knowledge || null,
  };
}

export async function getConferenceAtlasResponse(ctx: ConferenceChatContext): Promise<string> {
  let systemContent = VOICE_RULES + getSystemPrompt();

  const knowledge = getKnowledge();
  if (knowledge) {
    systemContent += `\n\n[RAG 지식 체계 사전]\n${knowledge}`;
  }

  const lessonsBlock = buildLessonsPromptBlock("conference", undefined);
  if (lessonsBlock) {
    systemContent += lessonsBlock;
    console.log(`[ConferenceAtlas] Injected lessons learned into system prompt`);
  }

  const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: systemContent },
  ];

  let recentHistory = ctx.conversationHistory.slice(-10);
  if (recentHistory.length > 0 && recentHistory[0].role !== "client") {
    recentHistory = recentHistory.slice(1);
  }
  for (const msg of recentHistory) {
    if (msg.role === "client") {
      messages.push({ role: "user", content: msg.content });
    } else if (msg.role === "atlas") {
      messages.push({ role: "assistant", content: msg.content });
    }
  }

  if (messages.length === 1) {
    messages.push({ role: "user", content: ctx.message });
  }

  try {
    const payloadSize = JSON.stringify(messages).length;
    const roleSequence = messages.map(m => m.role).join(" → ");
    console.log(`[ConferenceAtlas] PRE-FLIGHT: model=gpt-4o-mini, messages=${messages.length}, payload=${payloadSize} chars, roles=[${roleSequence}], history=${ctx.conversationHistory.length}→${recentHistory.length}, KB=${knowledge ? 'loaded' : 'none'}`);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      max_completion_tokens: 1024,
    });

    const content = response.choices[0]?.message?.content;
    const finishReason = response.choices[0]?.finish_reason;

    console.log(`[ConferenceAtlas] Response finish_reason: ${finishReason}, content length: ${content?.length ?? 0}`);

    if (!content || content.trim().length === 0) {
      console.error(`[ConferenceAtlas] WARNING: OpenAI returned empty content`);
      throw new Error(`Conference Atlas received empty response from OpenAI`);
    }

    return content;
  } catch (error: any) {
    console.error(`[ConferenceAtlas] Error:`, error.message || error);
    throw error;
  }
}
