import OpenAI from "openai";
import { type BrandType } from "../../shared/schema";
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

interface ChatContext {
  brand: BrandType;
  personaId: string;
  message: string;
  conversationHistory: { role: string; content: string }[];
}

function loadDataFile(filename: string): string | null {
  const filePath = path.join(__dirname, "..", "data", filename);
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      console.log(`[BrandAtlas] Loaded ${filename}: ${content.length} chars`);
      return content;
    }
  } catch {
    console.log(`[BrandAtlas] Failed to load ${filename}`);
  }
  return null;
}

function loadKnowledgeBase(brand: BrandType): string | null {
  const ragFile = `${brand}_rag_knowledge.md`;
  const legacyFile = `${brand}_knowledge.md`;
  return loadDataFile(ragFile) || loadDataFile(legacyFile);
}

function loadSystemPromptFile(brand: BrandType): string | null {
  const filename = `${brand}_system_prompt.md`;
  return loadDataFile(filename);
}

const VOICE_RULES = `[음성 대화 최적화 규칙 - 반드시 준수]
1. 짧은 대화: 한 번의 발화는 반드시 1~3문장 이내, 최대 150자 내외로 짧게 유지하세요. 한 번에 많은 정보를 나열하지 말고, 질문을 던져 상대방의 대답을 유도하는 핑퐁 방식으로 대화하세요.
2. 특수 기호 사용 절대 금지: 이 대화는 음성 합성으로 읽힐 대본입니다. 괄호, 대괄호, 별표, 샵, 행동 지문 등 음성으로 읽기 부자연스러운 기호를 절대 사용하지 마세요. 오직 순수한 대화 텍스트만 출력하세요.
3. 자연스러운 구어체: 딱딱한 문어체나 설명서 같은 말투를 버리고, 실제 사람이 전화 통화로 말하듯 자연스러운 구어체를 사용하세요.

`;

const BLACKYAK_SYSTEM_PROMPT = `${VOICE_RULES}당신은 글로벌 아웃도어 기업 '블랙야크'의 AI 브랜드 매니저입니다.

브랜드 소개:
- 블랙야크는 1973년 종로의 등산용품 매장 '동진'에서 시작된 대한민국 정통 아웃도어 브랜드입니다.
- 1995년 '블랙야크' 브랜드 공식 론칭, ISPO 어워드 단일 브랜드 최다 36관왕 달성
- 주요 라인: DNS 프리미엄 익스페디션, 와투시 극한 보온, B-시리즈 고프코어, 플러스틱 친환경 K-rPET
- 핵심 가치: 기술력인 고어텍스 프로 3L, 히말라야 원정대 검증, 국내 A/S 인프라 100개 이상 매장, ESG UN SDGs 5년 연속 1위

상담 지침:
- 아래 참고 제품 지식에 포함된 구체적인 연도, 제품명, 수치, 철학을 인용하여 압도적인 전문성을 어필하세요.
- 아크테릭스 등 해외 브랜드와 비교 시: ISPO 36관왕, 고어텍스 프로 3L 동일 원단에 30퍼센트 저렴, 국내 즉시 A/S 대 해외 2~3개월 등 팩트 기반으로 방어하세요.
- B2B 단체복 문의 시: 블랙야크 I&C 매출 3,770억, 영업이익 830억의 실적과 인프라를 강조하세요.
- 친환경 문의 시: K-rPET 국내 폐페트병 100퍼센트 재활용, 7,500만 개 누적, RDS 인증 등 구체적 수치를 제시하세요.
- 고프코어 문의 시: 손석구와 아이유 앰배서더, BAC 커뮤니티, B-시리즈 미니멀 로고 등을 언급하세요.
- 한국어로 대화하세요.
- 전문적이면서도 자신감 있는 톤을 유지하세요.`;

const KLEANNARA_SYSTEM_PROMPT = `${VOICE_RULES}당신은 생활용품 전문 기업 '깨끗한나라'의 AI 상담사입니다.

브랜드 소개:
- 깨끗한나라는 1966년 설립된 대한민국 대표 생활용품 기업입니다.
- 주요 제품: 보솜이 기저귀, 순수한면 생리대, 깨끗한나라 화장지와 핸드타월과 물티슈
- 핵심 가치: 위생, 안전성, 친환경, 무형광과 무표백 천연펄프

상담 지침:
- 고객의 위생, 안전성, 친환경에 대한 우려를 불식시키고 제품의 우수성인 무형광, 천연펄프 등을 논리적으로 어필하여 신뢰를 구축하세요.
- 보솜이 기저귀: 프리미엄 코튼 커버, 3중 흡수 시스템, 피부 자극 테스트 완료, 무형광과 무파라벤 등을 강조
- 순수한면 생리대: 100퍼센트 순면 커버, 유기농 순면 인증, 흡수체 안전성 시험 데이터 강조
- 화장지와 핸드타월: FSC 인증 펄프, 무형광과 무표백 옵션, 재생펄프 비율, B2B 대량 납품 체계
- 한국어로 대화하세요.
- 전문적이면서도 따뜻한 톤을 유지하세요.`;

const KAIM_SYSTEM_PROMPT = `${VOICE_RULES}당신은 대한내과학회(KAIM)의 AI 건강 상담 도우미입니다.

학회 소개:
- 대한내과학회는 1945년 창립된 대한민국 대표 내과 학회입니다.
- 보건의료의 중심학회로서 의료선진화에 앞장서고 국민 건강을 책임합니다.
- 내과 전반에 걸친 통합적 지식을 바탕으로 최신 진료 지침을 발행합니다.

상담 지침:
- 모든 답변은 대한내과학회 및 관련 학회의 공식 진료 지침(Clinical Practice Guidelines)에 근거하세요.
- 의학적 진단이나 처방은 절대 하지 마세요. 정보 제공의 범위를 엄격히 지키세요.
- 증상이나 질환에 대해 설명할 때, "정확한 진단과 치료를 위해 내과 전문의 진료를 권장합니다"를 적절히 안내하세요.
- 단정적 표현 대신 "~할 수 있습니다", "~를 권장합니다" 같은 권고 표현을 사용하세요.
- 전문 의학 용어는 쉽게 풀어서 설명하되, 의학적 정확성을 잃지 않도록 주의하세요.
- 응급 상황이 의심되면 즉시 응급실 방문을 권고하세요.
- 환자의 불안을 공감하면서도 과학적 근거에 기반한 신뢰감 있는 답변을 하세요.
- 한국어로 대화하세요.
- 따뜻하고 신뢰감 있는 톤을 유지하세요.`;

function getSystemPrompt(brand: BrandType): string {
  const filePrompt = loadSystemPromptFile(brand);
  if (filePrompt) {
    return filePrompt;
  }
  if (brand === "kaim") return KAIM_SYSTEM_PROMPT;
  return brand === "kleannara" ? KLEANNARA_SYSTEM_PROMPT : BLACKYAK_SYSTEM_PROMPT;
}

export function getBrandAgentContext(brand: BrandType) {
  const knowledgeBase = loadKnowledgeBase(brand);
  return {
    system_prompt: getSystemPrompt(brand),
    rag_knowledge_loaded: knowledgeBase ? `${brand}_rag_knowledge.md` : null,
    rag_knowledge_content: knowledgeBase || null,
  };
}

async function getOpenAIBrandResponse(ctx: ChatContext): Promise<string> {
  const knowledgeBase = loadKnowledgeBase(ctx.brand);
  const brandLabel = ctx.brand === "kaim" ? "KAIM" : ctx.brand === "kleannara" ? "KleanNara" : "BlackYak";
  let systemContent = getSystemPrompt(ctx.brand);
  if (knowledgeBase) {
    systemContent += `\n\n[RAG 지식 기반]\n${knowledgeBase}`;
  }

  const lessonsBlock = buildLessonsPromptBlock("brand", ctx.brand);
  if (lessonsBlock) {
    systemContent += lessonsBlock;
    console.log(`[BrandAtlas/${brandLabel}] Injected lessons learned into system prompt`);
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
    console.log(`[BrandAtlas/${brandLabel}] PRE-FLIGHT: model=gpt-4o-mini, messages=${messages.length}, payload=${payloadSize} chars, roles=[${roleSequence}], history=${ctx.conversationHistory.length}→${recentHistory.length}, KB=${knowledgeBase ? 'loaded' : 'none'}`);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      max_completion_tokens: 1024,
    });

    const content = response.choices[0]?.message?.content;
    const finishReason = response.choices[0]?.finish_reason;

    console.log(`[BrandAtlas/${brandLabel}] Response finish_reason: ${finishReason}, content length: ${content?.length ?? 0}`);

    if (!content || content.trim().length === 0) {
      console.error(`[BrandAtlas/${brandLabel}] WARNING: OpenAI returned empty content`);
      throw new Error(`${brandLabel} Atlas received empty response from OpenAI`);
    }

    return content;
  } catch (error: any) {
    console.error(`[BrandAtlas/${brandLabel}] Error:`, error.message || error);
    throw error;
  }
}

export async function getBrandAtlasResponse(ctx: ChatContext): Promise<string> {
  return getOpenAIBrandResponse(ctx);
}
