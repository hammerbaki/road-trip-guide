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

export interface ComparisonStock {
  code: string;
  name: string;
  color: string;
  price?: number;
  change?: number;
  changePct?: number;
  isUp?: boolean;
}

export interface ChartData {
  type: "stock_price" | "stock_comparison" | "stock_price_dual" | "stock_price_bar";
  title: string;
  subtitle?: string;
  period?: string;
  stocks?: ComparisonStock[];
  data: StockPricePoint[] | Record<string, string | number>[];
}

const STOCK_COLORS = ["#f87171", "#60a5fa", "#34d399", "#fbbf24", "#a78bfa"];

const STOCK_NAMES: Record<string, string> = {
  "005930": "삼성전자",
  "000660": "SK하이닉스",
  "066570": "LG전자",
  "005380": "현대차",
  "000270": "기아",
  "035720": "카카오",
  "035420": "NAVER",
  "207940": "삼성바이오로직스",
  "006400": "삼성SDI",
  "051910": "LG화학",
  "KOSPI": "코스피",
};

function getStockName(code: string): string {
  return STOCK_NAMES[code] || code;
}

function getPeriodLabel(period: string): string {
  const map: Record<string, string> = { "1week": "1주", "1month": "1개월", "3month": "3개월", "6month": "6개월", "1year": "1년" };
  return map[period] || "1개월";
}

interface StockHistory {
  code: string;
  period: string;
  records: { date: string; close: number }[];
}

interface CapturedPrice {
  code: string;
  price: number;
  change: number;
  changePct: number;
  isUp: boolean;
  asOf: string;
}

function parseKoreanNum(s: string): number {
  return Number(String(s).replace(/[,\s원]/g, "")) || 0;
}

function buildPriceBarChart(prices: CapturedPrice[]): ChartData | undefined {
  if (prices.length < 1) return undefined;
  const stocks: ComparisonStock[] = prices.map((p, i) => ({
    code: p.code,
    name: getStockName(p.code),
    color: STOCK_COLORS[i % STOCK_COLORS.length],
    price: p.price,
    change: p.change,
    changePct: p.changePct,
    isUp: p.isUp,
  }));
  const asOf = prices[0]?.asOf || "";
  const title = stocks.length === 1
    ? `${stocks[0].name} 현재가`
    : `${stocks.map((s) => s.name).join(" vs ")} 현재가 비교`;
  return {
    type: "stock_price_bar",
    title,
    subtitle: asOf ? `${asOf} 기준 실시간 현재가` : "실시간 현재가 기준",
    stocks,
    data: [],
  };
}

function buildDualPriceChart(histories: StockHistory[]): ChartData | undefined {
  if (histories.length < 2) return undefined;
  const stocks: ComparisonStock[] = histories.map((h, i) => ({
    code: h.code,
    name: getStockName(h.code),
    color: STOCK_COLORS[i % STOCK_COLORS.length],
  }));
  const allDates = new Set<string>();
  const lookups = histories.map((h) => {
    const map = new Map<string, number>();
    h.records.forEach((r) => {
      const price = typeof r.close === "number" ? r.close : Number(String(r.close).replace(/,/g, ""));
      map.set(r.date, price);
      allDates.add(r.date);
    });
    return { code: h.code, map };
  });
  const dates = Array.from(allDates).sort();
  const data: Record<string, string | number>[] = dates.map((date) => {
    const point: Record<string, string | number> = { date };
    lookups.forEach((l) => {
      const price = l.map.get(date);
      if (price !== undefined) point[l.code] = price;
    });
    return point;
  });
  const names = stocks.map((s) => s.name).join(" vs ");
  const periodLabel = getPeriodLabel(histories[0].period);
  return {
    type: "stock_price_dual",
    title: `${names} 실제 주가 추이`,
    subtitle: `${periodLabel} · 스케일 다른 종목을 좌우 독립 축으로 표시`,
    period: histories[0].period,
    stocks,
    data,
  };
}

function buildChartData(histories: StockHistory[]): ChartData | undefined {
  if (histories.length === 0) return undefined;

  if (histories.length === 1) {
    const h = histories[0];
    const name = getStockName(h.code);
    const isIndex = h.code === "KOSPI";
    return {
      type: "stock_price",
      title: `${name} ${isIndex ? "지수" : "주가"} 추이`,
      subtitle: isIndex ? `코스피 · ${getPeriodLabel(h.period)} 일별 종가` : `${h.code} · ${getPeriodLabel(h.period)} 기준`,
      period: h.period,
      data: h.records
        .slice()
        .reverse()
        .map((r) => ({
          date: r.date,
          price: typeof r.close === "number" ? r.close : Number(String(r.close).replace(/,/g, "")),
        })),
    };
  }

  const stocks: ComparisonStock[] = histories.map((h, i) => ({
    code: h.code,
    name: getStockName(h.code),
    color: STOCK_COLORS[i % STOCK_COLORS.length],
  }));

  const allDates = new Set<string>();
  const lookups = histories.map((h) => {
    const map = new Map<string, number>();
    h.records.forEach((r) => {
      const price = typeof r.close === "number" ? r.close : Number(String(r.close).replace(/,/g, ""));
      map.set(r.date, price);
      allDates.add(r.date);
    });
    return { code: h.code, map };
  });

  const dates = Array.from(allDates).sort();

  const baseValues = lookups.map((l) => {
    const firstDate = dates.find((d) => l.map.has(d));
    return firstDate ? l.map.get(firstDate)! : 1;
  });

  const data: Record<string, string | number>[] = dates.map((date) => {
    const point: Record<string, string | number> = { date };
    lookups.forEach((l, i) => {
      const price = l.map.get(date);
      if (price !== undefined) {
        const pct = ((price / baseValues[i]) - 1) * 100;
        point[l.code] = Math.round(pct * 100) / 100;
      }
    });
    return point;
  });

  const names = stocks.map((s) => s.name).join(" vs ");
  const periodLabel = getPeriodLabel(histories[0].period);

  return {
    type: "stock_comparison",
    title: `${names} 등락률 추이 비교`,
    subtitle: `${periodLabel} 기준 · 기준일 대비 등락률 (%) — 주가 추이가 아닙니다`,
    period: histories[0].period,
    stocks,
    data,
  };
}

export interface SamsungIRResponse {
  reply: string;
  usedFunctionCalling: boolean;
  charts: ChartData[];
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
  const capturedHistories: StockHistory[] = [];
  const capturedPrices: CapturedPrice[] = [];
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
          const stockCode = (fnArgs.stock_code as string) || "005930";
          const period = (fnArgs.period as string) || "1month";
          if (result.records && result.records.length > 0) {
            const alreadyCaptured = capturedHistories.some((h) => h.code === stockCode);
            if (!alreadyCaptured) {
              capturedHistories.push({ code: stockCode, period, records: result.records });
              console.log(`[SamsungIR] Captured stock history: ${stockCode} (${period}), ${result.records.length} records`);
            }
          }
        }

        if (fnName === "get_kospi_history" && toolResult && typeof toolResult === "object" && !("error" in (toolResult as object))) {
          const result = toolResult as { records?: { date: string; close: number }[]; period?: string };
          const period = (result.period as string) || (fnArgs.period as string) || "1month";
          if (result.records && result.records.length > 0) {
            const alreadyCaptured = capturedHistories.some((h) => h.code === "KOSPI");
            if (!alreadyCaptured) {
              capturedHistories.push({ code: "KOSPI", period, records: result.records });
              console.log(`[SamsungIR] Captured KOSPI history: (${period}), ${result.records.length} records`);
            }
          }
        }

        if (fnName === "get_stock_price" && toolResult && typeof toolResult === "object" && !("error" in (toolResult as object))) {
          const result = toolResult as { stock_code?: string; current_price?: string; change?: string; change_rate?: string; as_of_spoken?: string; as_of?: string };
          const stockCode = result.stock_code || (fnArgs.stock_code as string) || "005930";
          if (result.current_price && !capturedPrices.some((p) => p.code === stockCode)) {
            const price = parseKoreanNum(result.current_price);
            const change = parseKoreanNum(result.change || "0");
            const rateStr = (result.change_rate || "0").replace(/[+%]/g, "").replace(",", ".");
            const changePct = Math.abs(parseFloat(rateStr)) || 0;
            const isUp = (result.change_rate || "").startsWith("+") || change > 0;
            const asOf = result.as_of_spoken || result.as_of || "";
            capturedPrices.push({ code: stockCode, price, change: isUp ? Math.abs(change) : -Math.abs(change), changePct, isUp, asOf });
            console.log(`[SamsungIR] Captured stock price: ${stockCode} ${price}원 (${result.change_rate})`);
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
    const historyChart = buildChartData(capturedHistories);
    const priceBarChart = capturedPrices.length >= 1 ? buildPriceBarChart(capturedPrices) : undefined;
    const charts: ChartData[] = [];
    if (historyChart) charts.push(historyChart);
    if (priceBarChart) charts.push(priceBarChart);
    console.log(`[SamsungIR] Charts: histories=${capturedHistories.length}, prices=${capturedPrices.length}, count=${charts.length}, types=${charts.map((c) => c.type).join("+") || "none"}`);
    return { reply, usedFunctionCalling, charts };
  }

  console.log("[SamsungIR] Reached max tool rounds without final answer");
  return { reply: "죄송합니다, 요청 처리 중 오류가 발생했습니다. 다시 시도해 주세요.", usedFunctionCalling, charts: [] };
}
