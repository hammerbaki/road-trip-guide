import OpenAI from "openai";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import { dispatchTool, type ToolName } from "../tools/samsung-ir-tools";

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

export interface StockPricePoint {
  date: string;
  price: number;
}

export interface ChartData {
  type: "stock_price";
  title: string;
  subtitle?: string;
  period?: string;
  data: StockPricePoint[];
}

export interface SamsungIRResponse {
  reply: string;
  usedFunctionCalling: boolean;
  chartData?: ChartData;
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
let cachedTools: OpenAI.Chat.ChatCompletionTool[] | null = null;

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
  const now = new Date();
  const currentDate = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;
  if (cachedKnowledge === null || cachedDate !== currentDate) {
    const raw = loadFile("samsung_ir_rag_knowledge.md");
    cachedKnowledge = raw ? raw.replace(/\{\{current_date\}\}/g, currentDate) : null;
  }
  return cachedKnowledge;
}

function getTools(): OpenAI.Chat.ChatCompletionTool[] {
  if (cachedTools) return cachedTools;
  try {
    const raw = loadFile("tools_definition.json");
    if (!raw) return [];
    const defs: { name: string; description: string; input_schema: object }[] = JSON.parse(raw);
    cachedTools = defs.map((d) => ({
      type: "function" as const,
      function: {
        name: d.name,
        description: d.description,
        parameters: d.input_schema,
      },
    }));
    console.log(`[SamsungIR] Loaded ${cachedTools.length} tool definitions`);
    return cachedTools;
  } catch (e) {
    console.error("[SamsungIR] Failed to load tools_definition.json:", e);
    return [];
  }
}

export function clearSamsungIRCache() {
  cachedSystemPrompt = null;
  cachedKnowledge = null;
  cachedDate = null;
  cachedTools = null;
}

export function saveSamsungIRFile(type: "system_prompt" | "rag_knowledge", content: string) {
  const filename =
    type === "system_prompt" ? "samsung_ir_system_prompt.md" : "samsung_ir_rag_knowledge.md";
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

export async function getSamsungIRResponse(ctx: SamsungIRChatContext): Promise<SamsungIRResponse> {
  const systemPrompt = getSystemPrompt();
  const knowledge = getKnowledge();
  const tools = getTools();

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

  const payloadSize = messages.reduce(
    (acc, m) => acc + (typeof m.content === "string" ? m.content.length : 0),
    0
  );
  console.log(
    `[SamsungIR] PRE-FLIGHT: model=gpt-4.1, messages=${messages.length}, payload=${payloadSize} chars, tools=${tools.length}, history=${recentHistory.length}`
  );

  let usedFunctionCalling = false;
  let capturedChartData: ChartData | undefined;
  const MAX_TOOL_ROUNDS = 5;

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const response = await openai.chat.completions.create({
      model: "gpt-4.1",
      messages,
      ...(tools.length > 0 ? { tools } : {}),
      max_tokens: 4096,
    });

    const choice = response.choices[0];
    const finishReason = choice?.finish_reason;
    console.log(`[SamsungIR] Round ${round + 1}: finish_reason=${finishReason}`);

    if (finishReason === "tool_calls" || choice?.message?.tool_calls?.length) {
      usedFunctionCalling = true;
      const toolCalls = choice.message.tool_calls || [];
      messages.push({ role: "assistant", content: choice.message.content, tool_calls: toolCalls });

      for (const toolCall of toolCalls) {
        const fnName = toolCall.function.name as ToolName;
        let fnArgs: Record<string, unknown> = {};
        try {
          fnArgs = JSON.parse(toolCall.function.arguments || "{}");
        } catch {
          fnArgs = {};
        }

        console.log(`[SamsungIR] Calling tool: ${fnName}(${JSON.stringify(fnArgs)})`);
        let toolResult: unknown;
        try {
          toolResult = await dispatchTool(fnName, fnArgs);
        } catch (e) {
          toolResult = { error: `함수 실행 실패: ${e instanceof Error ? e.message : "알 수 없는 오류"}` };
        }

        if (fnName === "get_stock_history" && toolResult && typeof toolResult === "object" && !("error" in (toolResult as object))) {
          const result = toolResult as { records?: { date: string; close: number }[]; period?: string };
          if (result.records && result.records.length > 0) {
            const periodLabel = (fnArgs.period as string) === "1week" ? "1주" : (fnArgs.period as string) === "3month" ? "3개월" : (fnArgs.period as string) === "6month" ? "6개월" : (fnArgs.period as string) === "1year" ? "1년" : "1개월";
            capturedChartData = {
              type: "stock_price",
              title: "삼성전자 주가 추이",
              subtitle: `005930 · ${periodLabel} 기준`,
              period: fnArgs.period as string,
              data: result.records
                .slice()
                .reverse()
                .map((r) => ({
                  date: r.date,
                  price: typeof r.close === "number" ? r.close : Number(String(r.close).replace(/,/g, "")),
                })),
            };
          }
        }

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(toolResult),
        });
      }

      continue;
    }

    const reply = choice?.message?.content || "";
    if (!reply) {
      console.log(`[SamsungIR] WARNING: empty content at round ${round + 1}. finish_reason=${finishReason}`);
    }
    console.log(`[SamsungIR] Final response (round ${round + 1}): ${reply.substring(0, 120)}`);
    return { reply, usedFunctionCalling, chartData: capturedChartData };
  }

  console.log("[SamsungIR] Reached max tool rounds without final answer");
  return { reply: "죄송합니다, 요청 처리 중 오류가 발생했습니다. 다시 시도해 주세요.", usedFunctionCalling };
}
