import OpenAI from "openai";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import {
  searchRestaurants,
  getWeather,
  type MapMarker,
} from "../tools/namyeongdong-tools";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const MAX_TOOL_ROUNDS = 3;
const MODEL = "gpt-4.1-mini";

function loadFile(filename: string): string | null {
  try {
    const filePath = path.join(__dirname, "..", "data", filename);
    const content = fs.readFileSync(filePath, "utf-8");
    return content;
  } catch {
    return null;
  }
}

let cachedSystemPrompt: string | null = null;
let cachedKnowledge: string | null = null;
let cachedDate: string | null = null;
let cachedTools: OpenAI.Chat.Completions.ChatCompletionTool[] | null = null;

function getSystemPrompt(): string {
  const now = new Date();
  const currentDate = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;

  if (!cachedSystemPrompt || cachedDate !== currentDate) {
    let raw = loadFile("namyeongdong_system_prompt.md") || "";
    raw = raw.replace(/\{\{current_date\}\}/g, currentDate);
    cachedSystemPrompt = raw;
    cachedDate = currentDate;
    console.log(
      `[Namyeongdong] Loaded namyeongdong_system_prompt.md: ${raw.length} chars`,
    );
  }
  return cachedSystemPrompt;
}

function getKnowledge(): string | null {
  const now = new Date();
  const currentDate = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;
  if (cachedKnowledge === null || cachedDate !== currentDate) {
    const raw = loadFile("namyeongdong_rag_knowledge.md");
    cachedKnowledge = raw
      ? raw.replace(/\{\{current_date\}\}/g, currentDate)
      : null;
    if (cachedKnowledge) {
      console.log(
        `[Namyeongdong] Loaded namyeongdong_rag_knowledge.md: ${cachedKnowledge.length} chars`,
      );
    }
  }
  return cachedKnowledge;
}

function getTools(): OpenAI.Chat.Completions.ChatCompletionTool[] {
  if (cachedTools) return cachedTools;
  try {
    const raw = loadFile("namyeongdong_tools_definition.json");
    if (!raw) return [];
    const defs: { name: string; description: string; input_schema: object }[] =
      JSON.parse(raw);
    cachedTools = defs.map((d) => ({
      type: "function" as const,
      function: {
        name: d.name,
        description: d.description,
        parameters: d.input_schema,
      },
    }));
    console.log(`[Namyeongdong] Loaded ${cachedTools.length} tool definitions`);
    return cachedTools;
  } catch (e) {
    console.error(
      "[Namyeongdong] Failed to load namyeongdong_tools_definition.json:",
      e,
    );
    return [];
  }
}

export interface NamyeongdongChatContext {
  personaId: string;
  message: string;
  conversationHistory: { role: string; content: string }[];
  center?: { x: number; y: number; radius: number };
}

export interface NamyeongdongResponse {
  reply: string;
  usedToolUse: boolean;
  markers: MapMarker[] | null;
  sort_used?: string;
}

export function clearNamyeongdongCache() {
  cachedSystemPrompt = null;
  cachedKnowledge = null;
  cachedDate = null;
  cachedTools = null;
}

export function getNamyeongdongAgentContext() {
  const knowledge = getKnowledge();
  return {
    system_prompt: getSystemPrompt(),
    rag_knowledge_loaded: knowledge ? "namyeongdong_rag_knowledge.md" : null,
    rag_knowledge_chars: knowledge ? knowledge.length : 0,
  };
}

export async function getNamyeongdongResponse(
  ctx: NamyeongdongChatContext,
): Promise<NamyeongdongResponse> {
  const systemPrompt = getSystemPrompt();
  const knowledge = getKnowledge();
  const tools = getTools();

  const recentHistory = ctx.conversationHistory.slice(-20);

  const combinedSystem = knowledge
    ? `${systemPrompt}\n\n---\n\n# RAG 지식체계\n\n${knowledge}`
    : systemPrompt;

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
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

  console.log(
    `[Namyeongdong] PRE-FLIGHT: model=${MODEL}, messages=${messages.length}, tools=${tools.length}, history=${recentHistory.length}`,
  );

  let usedToolUse = false;
  let markers: MapMarker[] | null = null;
  let lastSortUsed: string | undefined;

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const response = await openai.chat.completions.create({
      model: MODEL,
      max_tokens: 8192,
      ...(tools.length > 0 ? { tools } : {}),
      messages,
    });

    const choice = response.choices[0];
    const finishReason = choice.finish_reason;

    console.log(
      `[Namyeongdong] Round ${round + 1}: finish_reason=${finishReason}`,
    );

    if (finishReason === "tool_calls" && choice.message.tool_calls?.length) {
      usedToolUse = true;

      messages.push(choice.message);

      for (const toolCall of choice.message.tool_calls) {
        const toolName = toolCall.function.name;
        let toolArgs: any;
        try {
          toolArgs = JSON.parse(toolCall.function.arguments);
        } catch {
          messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify({ error: "도구 인자 파싱 실패" }),
          });
          continue;
        }

        let toolResult: any;
        if (toolName === "search_restaurants") {
          try {
            const input = toolArgs as {
              query: string;
              x?: number;
              y?: number;
              radius?: number;
              sort?: 'distance' | 'accuracy';
            };
            lastSortUsed = input.sort || 'accuracy';
            const defaultX = ctx.center?.x ?? 126.9718;
            const defaultY = ctx.center?.y ?? 37.5413;
            const defaultRadius = ctx.center?.radius ?? 1000;
            const searchResult = await searchRestaurants(
              input.query,
              input.x ?? defaultX,
              input.y ?? defaultY,
              input.radius ?? defaultRadius,
              input.sort ?? 'accuracy',
            );
            toolResult = searchResult;

            if (searchResult.results?.length > 0) {
              markers = searchResult.results.map((r) => ({
                name: r.place_name,
                lat: parseFloat(r.y),
                lng: parseFloat(r.x),
                category: r.category_name,
                phone: r.phone || "",
                place_url: r.place_url || "",
                distance: r.distance || "",
                address: r.road_address_name || r.address_name,
              }));
            }
          } catch (err) {
            toolResult = {
              error: "카카오 API 호출 실패",
              details: String(err),
            };
          }
        } else if (toolName === "get_weather") {
          try {
            toolResult = await getWeather();
          } catch (err) {
            toolResult = { error: '날씨 정보 조회 실패', details: String(err) };
          }
        } else {
          toolResult = { error: `Unknown tool: ${toolName}` };
        }

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(toolResult),
        });
      }

      continue;
    }

    const reply = choice.message.content || "";

    if (finishReason === "length") {
      console.warn(`[Namyeongdong] Response truncated (finish_reason=length)`);
    }

    console.log(
      `[Namyeongdong] Final response (round ${round + 1}): ${reply.substring(0, 100)}`,
    );

    return { reply, usedToolUse, markers, sort_used: lastSortUsed };
  }

  return {
    reply: "죄송합니다, 요청을 처리하는 중 문제가 발생했습니다. 다시 시도해 주세요.",
    usedToolUse,
    markers,
  };
}
