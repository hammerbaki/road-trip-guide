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

function buildCLevelEvalPrompt(_ctx: EvaluateContext): string {
  return `당신은 C-Level 경영진을 보좌하는 독립적인 전략 분석가입니다. 아래 AI CEO와 AI 전략 참모 사이의 대화를 분석하여 경영진 인사이트 보고서를 작성하세요.

보고서는 다음 4개 블록으로 구성됩니다:
1. 핵심 이슈 진단: 대화의 핵심 위기나 안건을 1~2문장으로 요약합니다.
2. 재무 및 리스크 임팩트: 회사 수익성이나 평판에 미칠 영향을 요약합니다. 대화에서 구체적 수치가 언급되지 않았다면 해당 부분을 '내부 데이터 연동 필요'로 표기하세요.
3. 부서별 즉각 실행안: 대관, 홍보/마케팅, 경영기획, 생산/SCM 등 관련 실무 부서가 즉시 실행할 수 있는 구체적 액션을 도출합니다. 최소 2개, 최대 5개 부서를 포함하세요.
4. 전략 참모의 최종 제언: 전체 대화를 관통하는 핵심 조언 한 문장을 작성합니다.

추가로 다음을 반드시 포함하세요:
- briefingScript: 위 보고서 내용을 아나운서가 청취자에게 전달하듯 자연스러운 구어체로 작성한 음성 브리핑 대본. 300자 이내. 괄호, 특수기호, 영어 병기 없이 순수 한글 텍스트만 사용하세요.
- actionable_insight: 다음 보고에서 즉시 개선할 수 있는 한 줄 조언 (50자 이내)

출력 형식 (JSON만 출력):
{
  "coreIssueDiagnosis": "핵심 이슈 진단 텍스트",
  "financialRiskImpact": "재무 및 리스크 임팩트 텍스트",
  "departmentActions": [
    {"department": "부서명", "action": "실행안 텍스트"},
    {"department": "부서명", "action": "실행안 텍스트"}
  ],
  "strategicAdvice": "전략 참모의 최종 제언 한 문장",
  "briefingScript": "음성 브리핑 대본",
  "actionable_insight": "다음 보고에서 바로 적용할 조언"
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

function parseEvalResponse(content: string, mode: AgentMode): EvaluationResult & { actionable_insight?: string; new_knowledge_hint?: boolean } {
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Failed to parse evaluation JSON");

  const parsed = JSON.parse(jsonMatch[0]);

  if (mode === "clevel") {
    return {
      mode,
      overallScore: 0,
      metrics: [],
      summary: parsed.coreIssueDiagnosis || "",
      strengths: [],
      improvements: [],
      coreIssueDiagnosis: parsed.coreIssueDiagnosis || "",
      financialRiskImpact: parsed.financialRiskImpact || "",
      departmentActions: Array.isArray(parsed.departmentActions)
        ? parsed.departmentActions.map((d: any) => ({
            department: d.department || "",
            action: d.action || "",
          }))
        : [],
      strategicAdvice: parsed.strategicAdvice || "",
      briefingScript: parsed.briefingScript || "",
      actionable_insight: parsed.actionable_insight || parsed.strategicAdvice || null,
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

  const systemPrompt = ctx.mode === "brand"
    ? (ctx.brand === "kaim" ? buildKaimEvalPrompt(ctx) : buildBrandEvalPrompt(ctx))
    : ctx.mode === "clevel"
    ? buildCLevelEvalPrompt(ctx)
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

    const result = parseEvalResponse(content, ctx.mode);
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
      coreIssueDiagnosis: "분석에 일시적 오류가 발생하여 기본 보고서를 제공합니다. 다시 시도해주세요.",
      financialRiskImpact: "내부 데이터 연동 필요",
      departmentActions: [
        { department: "경영기획", action: "재분석 요청" },
      ],
      strategicAdvice: "안정적인 분석 환경 확보 후 재시도를 권고합니다.",
      briefingScript: "경영진 인사이트 보고서를 전달드립니다. 현재 분석에 일시적 오류가 발생하여 기본 보고서를 제공합니다. 재시도를 권고드립니다.",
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
