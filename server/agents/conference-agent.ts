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

const CARD_RULES = [
  {
    id: 'card_enrollment',
    suggestLabel: '모집요강 및 비용 보기',
    keywords: ['등록', '신청', '접수', '비용', '참가비', '수강료', '얼마', '자격', '모집', '지원', '가입', '결제', '납부', '2기', '추천'],
    intent: /참여|등록|신청|비용|돈|얼마|어떻게\s*(해|하|등록|신청)/
  },
  {
    id: 'card_curriculum',
    suggestLabel: '10주 커리큘럼 보기',
    keywords: ['커리큘럼', '일정', '주차', '강의', '수업', '교육', '뭐 배', '무엇을 배'],
    intent: /무엇|뭐|언제|몇 주|몇주|일정|커리큘럼|강의|수업/
  },
  {
    id: 'card_faculty',
    suggestLabel: '교수진 프로필 보기',
    keywords: ['교수', '강사', '선생님', '누가 가르', '교수진'],
    intent: /교수|강사|누가.*가르|선생/
  },
  {
    id: 'card_hangzhou',
    suggestLabel: '항저우 워크숍 일정 보기',
    keywords: ['항저우', '중국', '워크숍', '해외', '인사이트 투어', '알리바바', 'Rokid', '지리자동차', 'Unitree'],
    intent: /항저우|중국|워크숍|해외|투어|알리바바/
  },
  {
    id: 'card_overview',
    suggestLabel: '과정 개요 및 차별점 보기',
    keywords: ['소개', '특징', '차별점', '장점', '개요', '뭔가요', '어떤 과정'],
    intent: /소개|특징|차별|장점|어떤.*과정|뭔가/
  },
  {
    id: 'card_venue',
    suggestLabel: '반얀트리 호텔 시설 보기',
    keywords: ['장소', '위치', '어디', '반얀트리', '호텔', '주차', '교통', '찾아가'],
    intent: /장소|위치|어디|반얀트리|호텔|주차|교통|찾아/
  },
  {
    id: 'card_network',
    suggestLabel: '원우 네트워크 보기',
    keywords: ['참여자', '네트워킹', '원우회', '수료', '동기', '동문', '혜택', '누가 오', '누가 참'],
    intent: /참여자|네트워|원우|수료|동기|동문|혜택|누가.*오|누가.*참/
  },
];

function ensureCardTag(userMessage: string, aiResponse: string): string {
  const msg = userMessage.toLowerCase();

  const matchedRules = CARD_RULES.filter(rule => {
    const keywordHit = rule.keywords.some(kw => msg.includes(kw));
    const intentHit = rule.intent.test(msg);
    return keywordHit || intentHit;
  });

  console.log(`[ensureCardTag] matchedRules: [${matchedRules.map(r => r.id).join(', ')}] for query: "${userMessage.substring(0, 60)}"`);

  if (matchedRules.length === 0) {
    return aiResponse;
  }

  const hasCard = /\[CARD:\w+\]/.test(aiResponse);
  let result = aiResponse.trim();

  if (!hasCard) {
    const primaryRule = matchedRules[0];
    console.warn(`[CARD FALLBACK] LLM missed card tag. Injecting [CARD:${primaryRule.id}] for query: "${userMessage.substring(0, 50)}"`);
    result += `\n[CARD:${primaryRule.id}]`;
  }

  if (matchedRules.length >= 2) {
    const existingSuggests = (result.match(/\[SUGGEST:[^\]]+\]/g) || []);
    const existingSuggestCardIds = existingSuggests.map(s => {
      const m = /\[SUGGEST:.+?:(\w+)\]/.exec(s);
      return m ? m[1] : '';
    });
    console.log(`[ensureCardTag] existingSuggestCardIds: [${existingSuggestCardIds.join(', ')}]`);

    for (const rule of matchedRules) {
      if (rule.id === 'card_main') continue;
      if (!existingSuggestCardIds.includes(rule.id)) {
        console.warn(`[SUGGEST FALLBACK] Injecting [SUGGEST:${rule.suggestLabel}:${rule.id}]`);
        result += `\n[SUGGEST:${rule.suggestLabel}:${rule.id}]`;
      }
    }
  }

  return result;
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
      temperature: 0,
    });

    const content = response.choices[0]?.message?.content;
    const finishReason = response.choices[0]?.finish_reason;

    console.log(`[ConferenceAtlas] Response finish_reason: ${finishReason}, content length: ${content?.length ?? 0}`);

    if (!content || content.trim().length === 0) {
      console.error(`[ConferenceAtlas] WARNING: OpenAI returned empty content`);
      throw new Error(`Conference Atlas received empty response from OpenAI`);
    }

    return ensureCardTag(ctx.message, content);
  } catch (error: any) {
    console.error(`[ConferenceAtlas] Error:`, error.message || error);
    throw error;
  }
}
