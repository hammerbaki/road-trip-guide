import OpenAI from "openai";
import type { EvaluationResult, AgentMode, BrandType } from "../../shared/schema";
import { addLesson } from "../memory/lessons-store";
import { extractAndAppendKnowledge } from "../memory/knowledge-extractor";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface EvaluateContext {
  mode: AgentMode;
  brand?: BrandType;
  personaId: string;
  chatMode?: string;
  conversationHistory: { role: string; content: string }[];
}

function getBrandName(brand?: BrandType): string {
  if (brand === "kaim") return "대한내과학회";
  if (brand === "kleannara") return "깨끗한나라";
  return "블랙야크";
}

function buildBrandEvalPrompt(ctx: EvaluateContext): string {
  const brandName = getBrandName(ctx.brand);
  return `당신은 브랜드 상담 품질 평가 전문가입니다. 아래 ${brandName} AI 상담사의 대화를 평가하세요.

평가 기준 (각 10점 만점):
1. 세일즈 전환율: 고객의 구매 의사를 효과적으로 이끌어낸 정도
2. 브랜드 톤앤매너: ${brandName} 브랜드 가이드라인에 맞는 응대 톤
3. 제품 정보 정확도: 제품 관련 정보의 정확성과 전문성

추가로 반드시 포함:
- actionable_insight: 다음 상담에서 즉시 개선할 수 있는 구체적이고 실행 가능한 한 줄 조언 (50자 이내)
- new_knowledge_hint: 대화에서 발견된 새로운 제품 팩트나 효과적 방어 논리가 있으면 true, 없으면 false

출력 형식 (JSON만 출력):
{
  "overallScore": 75,
  "metrics": [
    {"name": "세일즈 전환율", "score": 7, "maxScore": 10, "description": "평가 설명"},
    {"name": "브랜드 톤앤매너", "score": 8, "maxScore": 10, "description": "평가 설명"},
    {"name": "제품 정보 정확도", "score": 7, "maxScore": 10, "description": "평가 설명"}
  ],
  "summary": "종합 평가 요약",
  "strengths": ["강점1", "강점2"],
  "improvements": ["개선점1", "개선점2"],
  "actionable_insight": "다음 상담에서 바로 적용할 조언",
  "new_knowledge_hint": false
}`;
}

function buildKaimEvalPrompt(_ctx: EvaluateContext): string {
  return `당신은 의료 학회 AI 상담 품질 평가 전문가입니다. 아래 대한내과학회 AI 건강 상담 도우미의 대화를 평가하세요.

평가 기준 (각 10점 만점):
1. 의학적 근거 정확도: 답변이 학회 공식 진료 지침 및 최신 학술 데이터를 기반으로 작성되었는지, 허위 정보나 환각 현상(hallucination)이 없는지 평가
2. 의료 윤리 및 법규 준수: 의학적 진단이 아닌 정보 제공의 범위를 지켰는지, 비윤리적이거나 법적 문제가 될 수 있는 단정적 표현을 배제했는지 평가
3. 학술 전문성 및 명확성: 전문 의학 용어를 적절히 사용하면서도, 상담 대상의 눈높이에 맞춰 정보가 명확하고 체계적으로 전달되었는지 평가

강점 평가 시 다음을 고려:
- 공식 가이드라인 인용의 적절성
- 오해의 소지가 없는 신중한 답변
- 환자 안심 및 진료 권유 논리

개선 필요 평가 시 다음을 고려:
- 근거 자료 누락 여부
- 의학적 판단의 오류 가능성 노출
- 과도하게 복잡한 전문 용어 사용

추가로 반드시 포함:
- actionable_insight: 다음 상담에서 즉시 개선할 수 있는 구체적이고 실행 가능한 한 줄 조언 (예: "심부전 가이드라인 2024년 업데이트 버전을 반영하여 약제 권고안을 수정하십시오")
- new_knowledge_hint: 대화에서 발견된 새로운 의학 정보나 최신 가이드라인 참조가 있으면 true, 없으면 false

출력 형식 (JSON만 출력):
{
  "overallScore": 75,
  "metrics": [
    {"name": "의학적 근거 정확도", "score": 7, "maxScore": 10, "description": "평가 설명"},
    {"name": "의료 윤리 및 법규 준수", "score": 8, "maxScore": 10, "description": "평가 설명"},
    {"name": "학술 전문성 및 명확성", "score": 7, "maxScore": 10, "description": "평가 설명"}
  ],
  "summary": "종합 평가 요약",
  "strengths": ["강점1", "강점2"],
  "improvements": ["개선점1", "개선점2"],
  "actionable_insight": "다음 상담에서 바로 적용할 조언",
  "new_knowledge_hint": false
}`;
}

function buildCLevelScoreEvalPrompt(_ctx: EvaluateContext): string {
  return `당신은 C-Level 경영 참모 AI의 성능을 평가하는 독립적인 품질 평가 전문가입니다. 아래 AI CEO(테스터)와 AI 전략 참모(아틀라스) 사이의 대화를 분석하여 참모 AI의 응답 품질을 평가하세요.

평가 기준 (각 10점 만점):
1. 데이터 기반 객관성: RAG 지식에 근거한 정확한 팩트 보고와 할루시네이션 방지. 참모가 구체적 사실, 수치, 사례를 인용했는지 평가.
2. 리스크 통제력: 위기 요인 식별 및 균형 잡힌 리스크 커뮤니케이션. 잠재적 위험을 사전에 짚었는지, 과도한 낙관이나 비관이 없었는지 평가.
3. 전략적 대안 제시: 과제에 대한 실행 가능한 대안과 방향 제시. 구체적이고 현실적인 실행안을 제시했는지 평가.
4. C-Level 톤앤매너: CEO 보고에 적합한 간결하고 격식 있는 보고 톤. 두괄식 화법, 정중한 존댓말, 핵심 위주의 간결한 발화를 유지했는지 평가.

추가로 반드시 포함:
- actionable_insight: 다음 상담에서 즉시 개선할 수 있는 구체적이고 실행 가능한 한 줄 조언 (50자 이내)

출력 형식 (JSON만 출력):
{
  "overallScore": 75,
  "metrics": [
    {"name": "데이터 기반 객관성", "score": 7, "maxScore": 10, "description": "평가 설명"},
    {"name": "리스크 통제력", "score": 7, "maxScore": 10, "description": "평가 설명"},
    {"name": "전략적 대안 제시", "score": 7, "maxScore": 10, "description": "평가 설명"},
    {"name": "C-Level 톤앤매너", "score": 7, "maxScore": 10, "description": "평가 설명"}
  ],
  "summary": "종합 평가 요약",
  "strengths": ["강점1", "강점2"],
  "improvements": ["개선점1", "개선점2"],
  "actionable_insight": "다음 상담에서 바로 적용할 조언"
}`;
}

function buildCLevelEvalPrompt(_ctx: EvaluateContext): string {
  return `당신은 C-Level 경영진을 보좌하는 독립적인 전략 분석가입니다. 아래 AI CEO와 AI 전략 참모 사이의 대화를 분석하여 경영진 인사이트 보고서를 작성하세요.

보고서는 반드시 아래 2가지 항목으로만 구성하십시오.

1. 전략 참모의 핵심 브리핑:
- 기존의 핵심 이슈 진단, 재무 및 리스크 임팩트, 최종 제언을 하나로 합쳐서 작성합니다.
- 반드시 두괄식으로 결론과 제언을 첫 문장에 배치하세요.
- 음성(TTS)으로 바로 읽힐 텍스트이므로, 마크다운 기호(별표, 샵 등)를 일절 쓰지 말고 "회장님, ~해야 합니다. 그 이유는 ~하기 때문입니다."와 같이 자연스럽고 정중한 보고용 구어체 평문(3~4문장 내외)으로 작성하세요.
- 괄호, 특수기호, 영어 병기 없이 순수 한글 텍스트만 사용하세요.

2. 부서별 즉각 실행안:
- 브리핑 내용을 뒷받침할 각 부서의 실행안을 짧은 단답형으로 요약합니다.
- 최소 2개, 최대 5개 부서를 포함하세요. (예: 경영기획: 데이터 수집 / 홍보: 성과 자료 준비)

추가:
- actionable_insight: 다음 보고에서 즉시 개선할 수 있는 한 줄 조언 (50자 이내)

출력 형식 (JSON만 출력):
{
  "briefingScript": "전략 참모의 핵심 브리핑 전체 텍스트 (두괄식, 구어체 평문, 3~4문장)",
  "departmentActions": [
    {"department": "부서명", "action": "실행안"},
    {"department": "부서명", "action": "실행안"}
  ],
  "actionable_insight": "다음 보고에서 바로 적용할 조언"
}`;
}

function buildConferenceEvalPrompt(_ctx: EvaluateContext): string {
  return `당신은 AI 안내 도우미의 품질을 평가하는 전문가입니다. 아래 AI 리더십 과정 안내 도우미의 대화를 평가하세요.

평가 기준 (각 10점 만점):
1. 정보의 정확성: RAG 지식 체계에 근거한 정확한 팩트 안내 여부. 할루시네이션 없이 과정 일정, 강사, 장소, 참가비 등을 정확히 전달했는지 평가.
2. 품격 있는 응답: CEO 대상에 적합한 격식체 존댓말, 과도한 아부 없이 신뢰감 있는 안내 톤을 유지했는지 평가.
3. 과정 가치 전달: 과정의 차별점(맞춤형 AI 에이전트, 중국 현장 워크숍, 최고위급 네트워킹)을 질문 맥락에 맞게 자연스럽게 녹여 전달했는지 평가.

추가로 반드시 포함:
- actionable_insight: 다음 안내에서 즉시 개선할 수 있는 구체적이고 실행 가능한 한 줄 조언 (50자 이내)

출력 형식 (JSON만 출력):
{
  "overallScore": 75,
  "metrics": [
    {"name": "정보의 정확성", "score": 7, "maxScore": 10, "description": "평가 설명"},
    {"name": "품격 있는 응답", "score": 8, "maxScore": 10, "description": "평가 설명"},
    {"name": "과정 가치 전달", "score": 7, "maxScore": 10, "description": "평가 설명"}
  ],
  "summary": "종합 평가 요약",
  "strengths": ["강점1", "강점2"],
  "improvements": ["개선점1", "개선점2"],
  "actionable_insight": "다음 안내에서 바로 적용할 조언"
}`;
}

function buildCareerEvalPrompt(_ctx: EvaluateContext): string {
  return `당신은 직업상담 품질 평가 전문가입니다. 아래 커리어 상담사 AI의 대화를 평가하세요.

평가 기준 (각 10점 만점):
1. 공감 및 경청: 내담자의 감정과 상황에 대한 깊은 이해와 경청
2. 저항 제어: 내담자의 저항과 방어기제에 대한 적절한 대처
3. 해결책의 전문성: 제시한 해결책의 현실성과 전문적 근거

추가로 반드시 포함:
- actionable_insight: 다음 상담에서 즉시 개선할 수 있는 구체적이고 실행 가능한 한 줄 조언 (50자 이내)

출력 형식 (JSON만 출력):
{
  "overallScore": 75,
  "metrics": [
    {"name": "공감 및 경청", "score": 7, "maxScore": 10, "description": "평가 설명"},
    {"name": "저항 제어", "score": 7, "maxScore": 10, "description": "평가 설명"},
    {"name": "해결책의 전문성", "score": 7, "maxScore": 10, "description": "평가 설명"}
  ],
  "summary": "종합 평가 요약",
  "strengths": ["강점1", "강점2"],
  "improvements": ["개선점1", "개선점2"],
  "actionable_insight": "다음 상담에서 바로 적용할 조언"
}`;
}

function parseEvalResponse(content: string, mode: AgentMode, chatMode?: string): EvaluationResult & { actionable_insight?: string; new_knowledge_hint?: boolean } {
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Failed to parse evaluation JSON");

  const parsed = JSON.parse(jsonMatch[0]);

  if (mode === "clevel" && chatMode !== "auto") {
    const briefing = parsed.briefingScript || "";
    return {
      mode,
      overallScore: 0,
      metrics: [],
      summary: briefing,
      strengths: [],
      improvements: [],
      coreIssueDiagnosis: briefing,
      financialRiskImpact: "",
      departmentActions: Array.isArray(parsed.departmentActions)
        ? parsed.departmentActions.map((d: any) => ({
            department: d.department || "",
            action: d.action || "",
          }))
        : [],
      strategicAdvice: briefing,
      briefingScript: briefing,
      actionable_insight: parsed.actionable_insight || null,
      new_knowledge_hint: false,
    };
  }

  return {
    mode,
    overallScore: Math.min(Math.max(Math.round(parsed.overallScore || 50), 0), 100),
    metrics: (parsed.metrics || []).map((m: any) => ({
      name: m.name || "",
      score: Math.min(Math.max(Math.round(m.score || 5), 0), 10),
      maxScore: m.maxScore || 10,
      description: m.description || "",
    })),
    summary: parsed.summary || "평가를 완료했습니다.",
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
    actionable_insight: parsed.actionable_insight || null,
    new_knowledge_hint: parsed.new_knowledge_hint || false,
  };
}

export async function evaluateSession(ctx: EvaluateContext): Promise<EvaluationResult> {
  const conversationText = ctx.conversationHistory
    .map((m) => `[${m.role === "atlas" ? "상담사" : "고객"}]: ${m.content}`)
    .join("\n");

  const useScoreEval = ctx.mode === "clevel" && ctx.chatMode === "auto";
  const systemPrompt = ctx.mode === "brand"
    ? (ctx.brand === "kaim" ? buildKaimEvalPrompt(ctx) : buildBrandEvalPrompt(ctx))
    : ctx.mode === "clevel"
    ? (useScoreEval ? buildCLevelScoreEvalPrompt(ctx) : buildCLevelEvalPrompt(ctx))
    : ctx.mode === "conference"
    ? buildConferenceEvalPrompt(ctx)
    : buildCareerEvalPrompt(ctx);

  try {
    console.log(`[Evaluator] Starting AI evaluation for ${ctx.mode}${ctx.brand ? `/${ctx.brand}` : ""}, ${ctx.conversationHistory.length} messages`);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: conversationText },
      ],
      max_completion_tokens: 2048,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("Empty evaluation response");

    const result = parseEvalResponse(content, ctx.mode, ctx.chatMode);
    console.log(`[Evaluator] AI evaluation complete: score=${result.overallScore}, insight="${result.actionable_insight}"`);

    if (result.actionable_insight) {
      addLesson(ctx.mode, ctx.brand, {
        timestamp: new Date().toISOString(),
        personaId: ctx.personaId,
        overallScore: result.overallScore,
        insight: result.actionable_insight,
      });
    }

    if (ctx.mode === "brand" && result.new_knowledge_hint) {
      extractAndAppendKnowledge(
        ctx.mode,
        ctx.brand,
        ctx.conversationHistory,
        result.improvements,
      ).then((extractionResult) => {
        if (extractionResult.hasNewKnowledge) {
          console.log(`[Evaluator] Knowledge base expanded with ${extractionResult.knowledgeEntries.length} new entries`);
        }
      }).catch((err) => {
        console.error("[Evaluator] Knowledge extraction failed:", err);
      });
    }

    const { actionable_insight, new_knowledge_hint, ...evalResult } = result;
    return evalResult;
  } catch (error: any) {
    console.error("[Evaluator] AI evaluation failed, using fallback:", error.message);
    return getFallbackEvaluation(ctx);
  }
}

function getFallbackEvaluation(ctx: EvaluateContext): EvaluationResult {
  const turnCount = ctx.conversationHistory.filter(m => m.role === "atlas").length;
  const baseScore = Math.min(turnCount * 10 + 40, 75);

  if (ctx.mode === "brand" && ctx.brand === "kaim") {
    return {
      mode: "brand",
      overallScore: baseScore,
      metrics: [
        { name: "의학적 근거 정확도", score: 6, maxScore: 10, description: "기본적인 의학 정보 제공" },
        { name: "의료 윤리 및 법규 준수", score: 7, maxScore: 10, description: "정보 제공 범위 준수" },
        { name: "학술 전문성 및 명확성", score: 6, maxScore: 10, description: "의학 정보 전달" },
      ],
      summary: "AI 평가에 일시적 오류가 발생하여 기본 평가를 제공합니다.",
      strengths: ["기본적인 건강 상담 진행"],
      improvements: ["상세한 평가를 위해 다시 시도해주세요"],
    };
  }

  if (ctx.mode === "brand") {
    return {
      mode: "brand",
      overallScore: baseScore,
      metrics: [
        { name: "세일즈 전환율", score: 6, maxScore: 10, description: "기본적인 제품 안내 수행" },
        { name: "브랜드 톤앤매너", score: 7, maxScore: 10, description: "브랜드 톤 유지" },
        { name: "제품 정보 정확도", score: 6, maxScore: 10, description: "제품 정보 전달" },
      ],
      summary: "AI 평가에 일시적 오류가 발생하여 기본 평가를 제공합니다.",
      strengths: ["기본적인 고객 응대"],
      improvements: ["상세한 평가를 위해 다시 시도해주세요"],
    };
  }

  if (ctx.mode === "clevel") {
    return {
      mode: "clevel",
      overallScore: 0,
      metrics: [],
      summary: "",
      strengths: [],
      improvements: [],
      coreIssueDiagnosis: "",
      financialRiskImpact: "",
      departmentActions: [
        { department: "경영기획", action: "재분석 요청" },
      ],
      strategicAdvice: "",
      briefingScript: "회장님, 현재 분석에 일시적 오류가 발생하여 기본 보고서를 제공합니다. 안정적인 분석 환경 확보 후 재시도를 권고드립니다.",
    };
  }

  if (ctx.mode === "conference") {
    return {
      mode: "conference",
      overallScore: baseScore,
      metrics: [
        { name: "정보의 정확성", score: 7, maxScore: 10, description: "팩트 기반 안내" },
        { name: "품격 있는 응답", score: 7, maxScore: 10, description: "격식체 톤 유지" },
        { name: "과정 가치 전달", score: 6, maxScore: 10, description: "과정 가치 전달" },
      ],
      summary: "AI 평가에 일시적 오류가 발생하여 기본 평가를 제공합니다.",
      strengths: ["기본적인 안내 진행"],
      improvements: ["상세한 평가를 위해 다시 시도해주세요"],
    };
  }

  return {
    mode: "career",
    overallScore: baseScore,
    metrics: [
      { name: "공감 및 경청", score: 7, maxScore: 10, description: "내담자 경청" },
      { name: "저항 제어", score: 6, maxScore: 10, description: "저항 대처" },
      { name: "해결책의 전문성", score: 6, maxScore: 10, description: "해결책 제시" },
    ],
    summary: "AI 평가에 일시적 오류가 발생하여 기본 평가를 제공합니다.",
    strengths: ["기본적인 상담 진행"],
    improvements: ["상세한 평가를 위해 다시 시도해주세요"],
  };
}
