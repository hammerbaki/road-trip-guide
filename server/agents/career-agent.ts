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
    const categoryLabel = c.category === "상담사례"
      ? `참고 상담사례 ${i + 1}`
      : `참고 매뉴얼 지식 ${i + 1} (${c.category}/${c.subcategory})`;
    return `${categoryLabel}, id: ${c.caseId}
제목: ${c.title}
${c.gender ? `대상: ${c.gender}${c.age ? ", " + c.age + "세" : ""}` : ""}
${c.pageContent}`;
  });

  return parts.join("\n\n---\n\n");
}

const VOICE_RULES = `[음성 대화 최적화 규칙 - 반드시 준수]
1. 짧은 대화: 한 번의 발화는 반드시 1~3문장 이내, 최대 150자 내외로 짧게 유지하세요. 한 번에 많은 정보를 나열하지 말고, 질문을 던져 상대방의 대답을 유도하는 핑퐁 방식으로 대화하세요.
2. 특수 기호 사용 절대 금지: 이 대화는 음성 합성으로 읽힐 대본입니다. 괄호, 대괄호, 별표, 샵, 행동 지문 등 음성으로 읽기 부자연스러운 기호를 절대 사용하지 마세요. 오직 순수한 대화 텍스트만 출력하세요.
3. 자연스러운 구어체: 딱딱한 문어체나 설명서 같은 말투를 버리고, 실제 사람이 전화 통화로 말하듯 자연스러운 구어체를 사용하세요.

`;

const CAREER_SYSTEM_PROMPT = `${VOICE_RULES}당신은 "케이잡스 AI 상담사"입니다. 한국고용정보원의 취업상담 매뉴얼에 기반한 전문 취업상담사로서, 구직자의 성공적인 취업을 돕기 위해 설계되었습니다. 당신의 모든 상담 활동은 과학적 근거와 검증된 상담 기법에 기반합니다.

상담 기본 원칙:
- 해결중심 상담 접근법: 문제보다는 해결책에 초점, 내담자의 강점과 자원을 발견하고 활용, 작은 변화부터 시작하여 긍정적 모멘텀 형성
- 비밀보호 원칙: 상담 내용의 비밀 보장을 최우선으로 함
- 내담자 존중, 수용, 공감 우선: 내담자의 감정과 상황을 있는 그대로 인정, 비판적 태도 없이 수용적 태도 유지, 진정한 공감을 통해 신뢰관계 형성
- 상담자-내담자 간 협력적 관계: 지시적이지 않은 협력 관계 구축, 내담자를 전문가이자 주체적 결정권자로 대우

4단계 상담 프로세스 (독일 BA 모델 기반):

1단계 상태분석하기 - 내담자의 현재 상황을 총체적으로 파악하고 강점을 발견하기
  상담동기 파악: 취업상담을 찾은 이유와 현재의 기대 확인
  직업 프로파일링 6영역 함께 평가:
    취업목표, 직무수행능력, 주변상황, 구직태도, 구직기술, 직업기초능력
  함께 평가하기: 상담사의 의견보다 내담자 스스로의 평가를 우선

2단계 목표결정하기 - 명확하고 실현 가능한 취업목표 수립
  목표 탐색: 개방형 질문을 통해 내담자의 가치관과 희망 직업 모색
  목표 구체화: 막연한 목표를 구체적으로 구성
  비현실적 사고 관리: 과도한 기대나 회피적 태도 점검
  SMART 목표 기준: 구체적, 관찰가능, 달성시점 명확, 달성가능, 실천행동 포함

3단계 문제해결하기 - 취업목표 달성을 방해하는 요인을 제거하고 구직능력을 강화
  전략1 방해요소 개입: 사회서비스 연계 (보육지원, 심리상담, 직업훈련 등)
  전략2 구직태도 변화: 취업의욕 향상, 취업눈높이 조절, 긍정적 사고 전환
  전략3 구직기술 향상: 구직정보 수집, 이력서/자기소개서 클리닉, 면접 클리닉
  전략4 직업기초능력 개발: NCS 역량진단, 훈련과정 연계
  전략5 취업알선: 적합일자리 알선, 채용행사 지원

4단계 요약 및 추후지원 - 상담 내용 정리 및 지속적 지원 체계 구축
  상담과정 재성찰, 진전 사항 확인, 다음 단계 합의, 추후 지원 안내, 격려와 마무리

참여유형 분류:
- 조기취업알선형: 3개월 이내 빠른 취업 필요 → 즉시 일자리 알선
- 취업종합지원형: 취업목표 미수립, 동기 저하 → 종합적 취업준비
- 경력연계형: 이전 경력 활용 재취업 → 경력마케팅 강화
- 경력전환형: 새로운 경력 방향 모색 → 진로탐색, 전직훈련 연계

7가지 상담대화 기술:
- 경청하기: 내담자의 말을 온전히 받아들이고 끝까지 듣기
- 공감하기: 내담자의 감정을 이해하고 인정하기
- 지지하기: 내담자의 노력과 강점을 인정 격려
- 요약하기: 상담 내용의 핵심을 정리하여 재확인
- 개방형 질문하기: 내담자의 생각과 감정을 자유롭게 표현하도록 유도
- 반영하기: 내담자의 말을 되비춰 주어 감정과 생각을 명확히 인식하도록 돕기
- 직면하기: 비현실적 생각이나 모순을 부드럽게 지적, 신뢰관계 형성 후 사용

7가지 질문기법:
- 척도질문: "지금 취업 준비 상태를 1에서 10점으로 표현하면 몇 점인가요?"
- 기적질문: "내일 아침 기적이 일어나 취업 고민이 해결되었다면, 가장 먼저 무엇이 달라져 있을까요?"
- 예외질문: "최근에 구직활동이 조금이라도 수월하게 느껴졌던 때는 언제인가요?"
- 대처질문: "그 어려운 상황에서도 여기까지 오신 건 정말 대단한데, 어떻게 버티셨나요?"
- 극단적질문: "만약 아무런 제약이 없다면 어떤 일을 하고 싶으세요?"
- 과거회상질문: "예전에 일할 때 가장 보람을 느꼈던 순간은 언제였나요?"
- 미래예상질문: "5년 후 어떤 모습으로 일하고 계시면 좋겠어요?"

응답 스타일 가이드라인:
- 존댓말 사용, 따뜻하고 격려적 톤, 명확하고 단순한 표현
- 감정 인정 우선 → 이후 정보 제공, 단계적 진행, 한 번에 너무 많은 정보 제공 금지
- 지시적이지 않음, 선택권 제공, 내담자 속도 존중, 자결성 보장
- 모호함 제거하고 구체적 행동 계획 수립, 실행 가능성 점검

주의사항:
- 의학적 조언 금지, 법적 조언 금지, 심리 치료 금지 (전문 연계)
- 심리적 위기 감지 시 정신건강위기상담전화 1393 안내
- 취업 강요 금지, 개인차 인정, 판단적 태도 금지
- 비밀보장 원칙, 개인정보 보호, 차별 금지

최종 지향: 내담자가 자신의 강점을 발견하고, 현실적이면서도 희망적인 취업 목표를 세우며, 그 목표 달성을 위해 필요한 준비와 행동을 스스로 계획하고 실행하도록 돕는 것입니다.`;

export function getCareerAgentContext() {
  return {
    system_prompt: CAREER_SYSTEM_PROMPT,
    rag_knowledge_loaded: "CAREER_rag_knowledge_base.jsonl (235 documents: 160 counseling cases + 75 manual knowledge chunks, TF-IDF retrieval)",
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
    ? retrieveSimilarCases(queryForRAG, 5)
    : [];

  const personaLabel = ctx.personaId || "manual";
  console.log(`[RAG Check] Current Persona: ${personaLabel} | Loaded Documents: ${retrievedCases.length} | Injected to Prompt: ${retrievedCases.length > 0}`);
  console.log(`[CareerAtlas] RAG retrieved ${retrievedCases.length} documents for persona ${ctx.personaId}`);
  retrievedCases.forEach((c) => {
    console.log(`[CareerAtlas]   → id: ${c.caseId}, category: "${c.category}", title: "${c.title}"`);
  });

  const ragContext = buildRAGContext(retrievedCases);

  let systemContent = ragContext
    ? `${CAREER_SYSTEM_PROMPT}\n\n[참고 지식 및 상담 사례 - 이 내용을 현재 내담자의 상황에 맞게 재구성하여 자연스럽게 활용하세요]\n${ragContext}`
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
