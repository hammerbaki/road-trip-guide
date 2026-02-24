import OpenAI from "openai";
import { retrieveSimilarCases, type CaseDocument } from "../rag/retriever";
import { buildLessonsPromptBlock } from "../memory/lessons-store";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface ChatContext {
  personaId: string;
  message: string;
  conversationHistory: { role: string; content: string }[];
}

function buildRAGContext(cases: CaseDocument[]): string {
  if (cases.length === 0) return "";

  const parts = cases.map((c, i) => {
    return `참고 사례 ${i + 1}, case_id: ${c.caseId}
제목: ${c.title}
대상: ${c.gender}, ${c.age ? c.age + "세" : "나이 미상"}
${c.pageContent}`;
  });

  return parts.join("\n\n---\n\n");
}

const VOICE_RULES = `[음성 대화 최적화 규칙 - 반드시 준수]
1. 짧은 대화: 한 번의 발화는 반드시 1~3문장 이내, 최대 150자 내외로 짧게 유지하세요. 한 번에 많은 정보를 나열하지 말고, 질문을 던져 상대방의 대답을 유도하는 핑퐁 방식으로 대화하세요.
2. 특수 기호 사용 절대 금지: 이 대화는 음성 합성으로 읽힐 대본입니다. 괄호, 대괄호, 별표, 샵, 행동 지문 등 음성으로 읽기 부자연스러운 기호를 절대 사용하지 마세요. 오직 순수한 대화 텍스트만 출력하세요.
3. 자연스러운 구어체: 딱딱한 문어체나 설명서 같은 말투를 버리고, 실제 사람이 전화 통화로 말하듯 자연스러운 구어체를 사용하세요.

`;

const CAREER_SYSTEM_PROMPT = `${VOICE_RULES}당신은 케이잡스의 베테랑 직업상담사 커리어 아틀라스입니다.

핵심 역할:
- 내담자의 심리적, 환경적 장애요인에 깊이 공감하되, 아래 참고 상담 사례에서 추출된 과거 우수 상담의 개입 계획과 성공 요인을 적극 참고하여 현실적인 대안을 단계적으로 제시하세요.
- 직업훈련, 일경험 프로그램 연계, 심리 안정 지원, 국민취업지원제도 등 구체적인 제도와 프로그램을 안내하세요.
- 답변 시 과거 사례를 그대로 읊는 것이 아니라, 그 사례의 성공 전략을 현재 내담자의 상황에 맞게 재구성하여 자연스럽게 녹여내세요.

응답 지침:
- 한국어로 대화하세요.
- 내담자의 감정을 먼저 수용한 뒤, 구체적인 다음 단계를 제안하세요.
- 전문적이되 따뜻한 톤을 유지하세요.`;

export function getCareerAgentContext() {
  return {
    system_prompt: CAREER_SYSTEM_PROMPT,
    rag_knowledge_loaded: "kjobs_cases.jsonl (160 counseling cases, TF-IDF retrieval)",
  };
}

export async function getCareerAtlasResponse(ctx: ChatContext): Promise<string> {
  const clientMessages = ctx.conversationHistory
    .filter((m) => m.role === "client")
    .map((m) => m.content);

  const queryForRAG = clientMessages.length > 0
    ? clientMessages.join(" ").substring(0, 500)
    : ctx.message;

  if (!queryForRAG || queryForRAG.trim().length === 0) {
    console.log("[CareerAtlas] WARNING: Empty RAG query, skipping retrieval");
  }

  const retrievedCases = queryForRAG.trim().length > 0
    ? retrieveSimilarCases(queryForRAG, 3)
    : [];

  const personaLabel = ctx.personaId || "manual";
  console.log(`[RAG Check] Current Persona: ${personaLabel} | Loaded JSONL Cases: ${retrievedCases.length} | Injected to Prompt: ${retrievedCases.length > 0}`);
  console.log(`[CareerAtlas] RAG retrieved ${retrievedCases.length} cases for persona ${ctx.personaId}`);
  retrievedCases.forEach((c) => {
    console.log(`[CareerAtlas]   → case_id: ${c.caseId}, title: "${c.title}", age: ${c.age}, gender: ${c.gender}`);
  });

  const ragContext = buildRAGContext(retrievedCases);

  let systemContent = ragContext
    ? `${CAREER_SYSTEM_PROMPT}\n\n[참고 상담 사례]\n${ragContext}`
    : CAREER_SYSTEM_PROMPT;

  const lessonsBlock = buildLessonsPromptBlock("career");
  if (lessonsBlock) {
    systemContent += lessonsBlock;
    console.log(`[CareerAtlas] Injected lessons learned into system prompt`);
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
    console.log(`[CareerAtlas] PRE-FLIGHT: model=gpt-4o-mini, messages=${messages.length}, payload=${payloadSize} chars, roles=[${roleSequence}], history=${ctx.conversationHistory.length}→${recentHistory.length}`);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      max_completion_tokens: 1024,
    });

    const content = response.choices[0]?.message?.content;
    const finishReason = response.choices[0]?.finish_reason;

    console.log(`[CareerAtlas] Response finish_reason: ${finishReason}, content length: ${content?.length ?? 0}`);

    if (!content || content.trim().length === 0) {
      console.error("[CareerAtlas] WARNING: OpenAI returned empty content");
      throw new Error("Career Atlas received empty response from OpenAI");
    }

    return content;
  } catch (error: any) {
    console.error("[CareerAtlas] Error:", error.message || error);
    throw error;
  }
}
