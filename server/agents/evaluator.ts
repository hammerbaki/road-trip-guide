import type { EvaluationResult, AgentMode, BrandType } from "../../shared/schema";

interface EvaluateContext {
  mode: AgentMode;
  brand?: BrandType;
  personaId: string;
  conversationHistory: { role: string; content: string }[];
}

function getBrandName(brand?: BrandType): string {
  if (brand === "kleannara") return "깨끗한나라";
  return "블랙야크";
}

function getBrandEvaluation(ctx: EvaluateContext): EvaluationResult {
  const turnCount = ctx.conversationHistory.filter(m => m.role === "atlas").length;
  const clientTurnCount = ctx.conversationHistory.filter(m => m.role === "client").length;
  const brandName = getBrandName(ctx.brand);

  const baseScore = Math.min(turnCount * 8, 30);
  const engagementBonus = Math.min(clientTurnCount * 5, 20);

  const salesScore = Math.min(Math.round(6 + Math.random() * 3 + (turnCount > 2 ? 1 : 0)), 10);
  const toneScore = Math.min(Math.round(7 + Math.random() * 2), 10);
  const accuracyScore = Math.min(Math.round(6 + Math.random() * 3), 10);

  const overallScore = Math.min(Math.round(baseScore + engagementBonus + (salesScore + toneScore + accuracyScore) * 1.5 + Math.random() * 5), 100);

  return {
    mode: "brand",
    overallScore,
    metrics: [
      {
        name: "세일즈 전환율",
        score: salesScore,
        maxScore: 10,
        description: "고객의 구매 의사를 효과적으로 이끌어냄",
      },
      {
        name: "브랜드 톤앤매너",
        score: toneScore,
        maxScore: 10,
        description: `${brandName} 브랜드 가이드라인에 맞는 응대`,
      },
      {
        name: "제품 정보 정확도",
        score: accuracyScore,
        maxScore: 10,
        description: "제품 관련 정보의 정확성과 전문성",
      },
    ],
    summary:
      overallScore >= 80
        ? `전반적으로 우수한 상담 품질을 보여주었습니다. ${brandName} 브랜드 가치를 잘 전달하며 고객 만족도를 높이는 응대를 수행했습니다.`
        : overallScore >= 60
        ? "양호한 수준의 상담이었습니다. 기본적인 CS 역량은 갖추었으나, 세일즈 전환 기술 향상이 필요합니다."
        : "기초적인 응대 역량이 확인되었으나, 전반적인 개선이 필요합니다. 제품 지식과 세일즈 스킬을 보강해주세요.",
    strengths:
      overallScore >= 70
        ? [
            "고객 불만에 대한 신속한 대응 자세",
            `${brandName} 브랜드 톤에 맞는 정중한 응대`,
            "구체적인 해결책 제시",
          ]
        : ["기본적인 고객 응대 매너 준수", "상담 진행의 자연스러운 흐름"],
    improvements:
      overallScore >= 80
        ? ["크로스셀링 기회 활용도 개선"]
        : [
            "고객의 감정에 더 깊이 공감하는 표현 필요",
            "업셀링/크로스셀링 기회 활용",
            "제품 전문 지식 보강 필요",
          ],
  };
}

function getCareerEvaluation(ctx: EvaluateContext): EvaluationResult {
  const turnCount = ctx.conversationHistory.filter(m => m.role === "atlas").length;
  const clientTurnCount = ctx.conversationHistory.filter(m => m.role === "client").length;

  const baseScore = Math.min(turnCount * 8, 30);
  const engagementBonus = Math.min(clientTurnCount * 5, 20);

  const listeningScore = Math.min(Math.round(7 + Math.random() * 2 + (turnCount > 2 ? 1 : 0)), 10);
  const resistanceScore = Math.min(Math.round(6 + Math.random() * 3), 10);
  const expertiseScore = Math.min(Math.round(6 + Math.random() * 3), 10);

  const overallScore = Math.min(Math.round(baseScore + engagementBonus + (listeningScore + resistanceScore + expertiseScore) * 1.5 + Math.random() * 5), 100);

  return {
    mode: "career",
    overallScore,
    metrics: [
      {
        name: "공감 및 경청",
        score: listeningScore,
        maxScore: 10,
        description: "내담자의 감정과 상황에 대한 깊은 이해와 경청",
      },
      {
        name: "저항 제어",
        score: resistanceScore,
        maxScore: 10,
        description: "내담자의 저항과 방어기제에 대한 적절한 대처",
      },
      {
        name: "해결책의 전문성",
        score: expertiseScore,
        maxScore: 10,
        description: "제시한 해결책의 현실성과 전문적 근거",
      },
    ],
    summary:
      overallScore >= 80
        ? "높은 수준의 상담 역량을 보여주었습니다. 내담자의 감정에 깊이 공감하면서도 전문적인 해결책을 제시하는 균형 잡힌 상담이었습니다."
        : overallScore >= 60
        ? "안정적인 상담 진행이었습니다. 공감 능력은 양호하나, 구체적인 행동 계획 수립에서 보완이 필요합니다."
        : "기본적인 상담 구조는 갖추었으나, 공감적 경청과 전문적 개입 기술의 향상이 필요합니다.",
    strengths:
      overallScore >= 70
        ? [
            "내담자의 감정을 잘 반영한 공감적 응답",
            "안전하고 신뢰할 수 있는 상담 분위기 형성",
            "단계적이고 실현 가능한 해결책 제안",
          ]
        : ["기본적인 상담 라포 형성", "내담자의 이야기에 대한 경청 자세"],
    improvements:
      overallScore >= 80
        ? ["심층적 감정 탐색 기법 활용"]
        : [
            "개방형 질문을 통한 깊이 있는 탐색 필요",
            "내담자의 저항에 대한 유연한 대처 기술",
            "근거 기반의 전문적 조언 보강",
          ],
  };
}

export async function evaluateSession(ctx: EvaluateContext): Promise<EvaluationResult> {
  await new Promise((resolve) => setTimeout(resolve, 1200 + Math.random() * 600));

  if (ctx.mode === "brand") {
    return getBrandEvaluation(ctx);
  } else {
    return getCareerEvaluation(ctx);
  }
}
