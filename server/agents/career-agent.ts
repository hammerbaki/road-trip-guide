import { careerPersonas } from "../../shared/schema";

interface ChatContext {
  personaId: string;
  message: string;
  conversationHistory: { role: string; content: string }[];
}

const careerResponses: Record<string, string[]> = {
  "career-1": [
    "안녕하세요. 편하게 말씀해 주세요. 3년차라면 처음의 열정과 현실 사이에서 많은 고민이 있으실 수 있어요. 지금 어떤 부분이 가장 힘드신지 천천히 이야기해 주실 수 있을까요?",
    "충분히 이해해요. 번아웃은 단순한 피로가 아니라 지속적인 스트레스가 축적된 결과입니다. 지금 느끼시는 감정은 매우 자연스러운 것이에요. 업무 중 어떤 순간에 가장 에너지가 소진되는 것 같으세요?",
    "그런 상황이 반복되면 정말 지치실 수밖에 없어요. 혹시 업무 외에 자신만의 회복 루틴이 있으신가요? 작은 것부터 시작해서 에너지를 충전할 수 있는 방법을 함께 찾아볼 수 있어요.",
    "좋습니다. 먼저 당장 줄일 수 있는 에너지 소모 요인을 파악하고, 작은 성취감을 느낄 수 있는 업무부터 재배치해보는 것은 어떨까요? 필요하다면 상사와의 업무 조정 대화 방법도 함께 준비해드릴 수 있어요.",
  ],
  "career-2": [
    "가장으로서 경제적 책임감 속에서 퇴사를 고민하는 것은 정말 큰 용기가 필요한 일이에요. 지금 이 자리에서 솔직하게 이야기해 주셔서 감사합니다. 어떤 이유로 퇴사를 생각하게 되셨나요?",
    "말씀 감사합니다. 경제적 불안과 직업적 불만족 사이에서 균형을 찾는 것이 핵심이 될 것 같아요. 현재 가계 상황과 퇴사 후 생활 가능 기간에 대해 구체적으로 살펴보신 적이 있으신가요?",
    "실질적인 재정 계획이 불안감을 줄이는 데 큰 도움이 됩니다. 먼저 6개월간의 필수 생활비를 계산해보고, 퇴사 전 이직 준비를 병행하는 전략도 고려해보시면 어떨까요? 경력 전환을 위한 구체적인 로드맵을 함께 세워볼 수 있어요.",
    "좋은 방향입니다. 당장 퇴사가 아닌 '준비된 전환'을 목표로 하면 심리적 안정감도 높아집니다. 이력서 업데이트, 네트워킹, 관련 스킬 습득 등의 단계별 계획을 세워보겠습니다.",
  ],
  "career-3": [
    "7년차 시니어 개발자로서 커리어 방향을 고민하시는 건 매우 성숙한 결정이에요. 이직을 고려하게 된 가장 큰 이유가 무엇인지 말씀해 주실 수 있나요?",
    "기술 성장의 정체와 새로운 도전에 대한 갈망은 시니어 레벨에서 흔히 느끼는 감정이에요. 매니지먼트 트랙과 IC(Individual Contributor) 트랙 중 어떤 방향에 더 관심이 있으신가요?",
    "좋습니다. 그 방향에 맞춰 현재 보유 스킬과 목표 포지션 사이의 갭을 분석해볼 필요가 있어요. 시장에서 원하는 기술 스택과 경험을 정리하고, 포트폴리오를 전략적으로 준비하는 것이 중요합니다.",
    "구체적인 이직 타임라인을 설정해보겠습니다. 1-2개월 내 포트폴리오 정비, 3개월 차 적극적 지원 시작, 이 과정에서 기술 블로그나 오픈소스 기여 등도 차별화 포인트가 될 수 있어요.",
  ],
  "career-4": [
    "취업 준비 과정에서 자존감이 낮아지는 것은 정말 많은 분들이 경험하는 일이에요. 혼자가 아니라는 것을 먼저 말씀드리고 싶어요. 지금 어떤 점이 가장 불안하신가요?",
    "면접 불안은 충분히 극복할 수 있어요. 불안의 원인이 준비 부족인지, 아니면 자기 평가가 너무 엄격한 것인지 함께 살펴볼까요? 보통 면접에서 어떤 상황이 가장 힘드세요?",
    "알겠습니다. 면접은 '나를 판매하는 자리'가 아니라 '서로를 알아가는 대화'라고 생각하시면 부담이 줄어들어요. 먼저 자신의 강점 3가지를 구체적인 경험과 함께 정리해보는 것부터 시작해볼까요?",
    "잘하고 계세요. 이렇게 준비한 내용을 바탕으로 모의 면접을 연습해보면 실전에서의 자신감이 크게 올라갈 거예요. 면접관의 질문 의도를 파악하는 방법도 함께 연습해보겠습니다.",
  ],
};

export async function getCareerAgentResponse(ctx: ChatContext): Promise<string> {
  // NOTE: 모드별 지식 기반(Knowledge Base) 연결 위치
  // 향후 FAISS 기반 RAG 파이프라인으로 상담 전문 문서를 로드할 수 있도록 여기에 연결

  // Mock: 외부 API (https://api.dummy.com/career) 대신 가짜 응답 반환
  const responseIndex = Math.floor(ctx.conversationHistory.filter(m => m.role === "assistant").length);
  const personaResponses = careerResponses[ctx.personaId] || careerResponses["career-1"];
  const response = personaResponses[Math.min(responseIndex, personaResponses.length - 1)];

  // 실제 구현 시 외부 API 호출:
  // const res = await fetch("https://api.dummy.com/career", { method: "POST", body: JSON.stringify(ctx) });
  // return await res.json();

  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 400));
  return response;
}
