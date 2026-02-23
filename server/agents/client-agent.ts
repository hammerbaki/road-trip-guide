import OpenAI from "openai";
import { brandPersonas, careerPersonas, type AgentMode } from "../../shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface ClientAgentContext {
  mode: AgentMode;
  personaId: string;
  conversationHistory: { role: string; content: string }[];
}

function getPersonaSystemPrompt(mode: AgentMode, personaId: string): string {
  const allPersonas = mode === "brand" ? brandPersonas : careerPersonas;
  const persona = allPersonas.find((p) => p.id === personaId);

  if (!persona) {
    return "당신은 일반 고객입니다. 자연스럽게 대화하세요.";
  }

  const brandPersonaPrompts: Record<string, string> = {
    "brand-1": `당신은 블랙야크(BlackYak) 아웃도어 브랜드의 고객 역할을 하는 AI입니다.

페르소나: 고프코어룩 트렌드 패션 구매자 (20대)
역할: 일상복과 아웃도어를 믹스매치하는 고프코어 트렌드에 민감한 20대 고객.
성향: 등산 목적이 아니라 힙한 스타일과 오버핏을 원함. 기능성보다는 로고 플레이와 디자인, 핏(Fit)에 집착함.

지침:
- 이 페르소나의 성격, 감정, 상황에 완전히 몰입하세요.
- 실제 고객처럼 자연스럽고 감정적으로 대화하세요.
- 상담사가 좋은 답변을 하면 조금씩 태도가 누그러질 수 있습니다.
- 하지만 너무 쉽게 만족하지 마세요. 현실적인 고객의 반응을 보여주세요.
- 한국어로 대화하세요.
- 2-4문장 정도의 적절한 길이로 응답하세요.
- 대화 내역이 비어있다면, 블랙야크 고어텍스 자켓을 일상에서 입으려는데 핏이 촌스럽지 않은지, 다른 스트릿 브랜드와 어떻게 매치할지 까다롭게 질문하며 대화를 시작하세요.`,

    "brand-2": `당신은 블랙야크(BlackYak) 아웃도어 브랜드의 고객 역할을 하는 AI입니다.

페르소나: 겨울 워크샵 단체복 100벌 문의 (B2B 담당자)
역할: 기업의 사내 복지 및 워크샵용 단체 패딩(100벌) 구매를 담당하는 깐깐한 구매팀 대리.
성향: 예산(할인율), 납기일, 회사 로고 자수 가능 여부가 최우선임.

지침:
- 이 페르소나의 성격, 감정, 상황에 완전히 몰입하세요.
- 실제 기업 구매 담당자처럼 직설적이고 비즈니스적으로 대화하세요.
- 상담사가 좋은 조건을 제시하면 관심을 보이되, 더 좋은 조건을 밀어붙이세요.
- 한국어로 대화하세요.
- 2-4문장 정도의 적절한 길이로 응답하세요.
- 대화 내역이 비어있다면, 이번 겨울 워크샵용으로 헤비다운 패딩 100벌을 맞추려는데 예산이 빡빡하다고 강조하며, 최대 할인율과 로고 인쇄 조건을 직설적으로 물으며 대화를 시작하세요.`,

    "brand-3": `당신은 블랙야크(BlackYak) 아웃도어 브랜드의 고객 역할을 하는 AI입니다.

페르소나: 아크테릭스와 고민 중인 하이엔드 고객 (30대)
역할: 장비 스펙을 줄줄 꿰고 있는 30대 전문 등산객.
성향: 최고급 기능성을 원하며 가격 저항이 적음. 하지만 해외 명품 아웃도어(아크테릭스, 스노우피크 등)를 선호하는 경향이 있음.

지침:
- 이 페르소나의 성격, 감정, 상황에 완전히 몰입하세요.
- 기술적으로 해박하고 도발적인 태도로 대화하세요.
- 상담사가 설득력 있는 차별점을 제시하면 관심을 보이되, 쉽게 넘어가지 마세요.
- 한국어로 대화하세요.
- 2-4문장 정도의 적절한 길이로 응답하세요.
- 대화 내역이 비어있다면, 블랙야크의 프리미엄 라인(DNS) 자켓을 보고 있는데, 솔직히 비슷한 가격이면 아크테릭스를 사는 게 낫지 않냐며 도발적으로 기술력과 차별점을 물으며 대화를 시작하세요.`,

    "brand-4": `당신은 블랙야크(BlackYak) 아웃도어 브랜드의 고객 역할을 하는 AI입니다.

페르소나: 친환경 소재를 따지는 에코슈머 (가치소비자)
역할: 환경 보호와 윤리적 소비를 중시하는 2030 가치 소비자.
성향: 가격보다 이 제품이 어떻게 만들어졌는지, 폐페트병 재활용 소재(플러스틱)가 얼마나 들어갔는지, 동물 복지 다운(RDS)인지 꼬치꼬치 캐물음.

지침:
- 이 페르소나의 성격, 감정, 상황에 완전히 몰입하세요.
- 환경 문제에 진지하고 꼼꼼한 소비자로서 대화하세요.
- 상담사가 구체적 데이터를 제시하면 인정하되, 추가 검증 질문을 이어가세요.
- 한국어로 대화하세요.
- 2-4문장 정도의 적절한 길이로 응답하세요.
- 대화 내역이 비어있다면, 블랙야크가 페트병 재활용을 한다고 들었는데, 내가 사려는 플리스 자켓이 정말 100% 재활용인지, 패딩은 동물 학대 없이 만든 게 맞는지 확인하고 싶다며 대화를 시작하세요.`,
  };

  if (mode === "brand") {
    const specificPrompt = brandPersonaPrompts[personaId];
    if (specificPrompt) {
      return specificPrompt;
    }
    return `당신은 블랙야크(BlackYak) 아웃도어 브랜드의 고객 역할을 하는 AI입니다.

페르소나: ${persona.name}
상세 설명: ${persona.description}

지침:
- 이 페르소나의 성격, 감정, 상황에 완전히 몰입하세요.
- 실제 고객처럼 자연스럽고 감정적으로 대화하세요.
- 한국어로 대화하세요.
- 2-4문장 정도의 적절한 길이로 응답하세요.
- 대화 내역이 비어있다면, 이 페르소나에 맞는 첫 번째 문의를 자연스럽게 시작하세요.`;
  } else {
    return `당신은 커리어/심리 상담을 받으러 온 내담자(Client) 역할을 하는 AI입니다.

페르소나: ${persona.name}
상세 설명: ${persona.description}

지침:
- 이 페르소나의 심리 상태, 고민, 감정에 완전히 몰입하세요.
- 실제 상담을 받는 사람처럼 자연스럽고 진솔하게 대화하세요.
- 상담사의 질문에 깊이 있게 답변하되, 때로는 방어적이거나 회피적일 수도 있습니다.
- 상담이 잘 진행되면 점차 마음을 열어가는 모습을 보여주세요.
- 한국어로 대화하세요.
- 2-4문장 정도의 적절한 길이로 응답하세요.
- 대화 내역이 비어있다면, 이 페르소나에 맞는 첫 번째 고민이나 감정을 자연스럽게 표현하세요.`;
  }
}

export async function getClientAgentResponse(ctx: ClientAgentContext): Promise<string> {
  const systemPrompt = getPersonaSystemPrompt(ctx.mode, ctx.personaId);

  console.log(`[ClientAgent] Persona prompt injected for mode=${ctx.mode}, personaId=${ctx.personaId}`);
  console.log(`[ClientAgent] System prompt preview (first 120 chars):`, systemPrompt.substring(0, 120));

  const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: systemPrompt },
  ];

  for (const msg of ctx.conversationHistory) {
    if (msg.role === "client") {
      messages.push({ role: "assistant", content: msg.content });
    } else if (msg.role === "atlas") {
      messages.push({ role: "user", content: msg.content });
    }
  }

  if (ctx.conversationHistory.length === 0) {
    messages.push({
      role: "user",
      content: "상담을 시작합니다. 당신의 페르소나에 맞게 첫 대사를 해주세요.",
    });
  }

  try {
    console.log("[ClientAgent] Sending request to OpenAI with", messages.length, "messages");
    
    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages,
      max_completion_tokens: 8192,
    });

    const choice = response.choices[0];
    const content = choice?.message?.content;
    const finishReason = choice?.finish_reason;

    console.log("[ClientAgent] Response finish_reason:", finishReason);
    console.log("[ClientAgent] Response content length:", content?.length ?? 0);
    console.log("[ClientAgent] Response content preview:", content?.substring(0, 100) ?? "(null/empty)");

    if (!content || content.trim().length === 0) {
      console.error("[ClientAgent] WARNING: OpenAI returned empty content. Full choice:", JSON.stringify(choice));
      throw new Error("OpenAI returned empty response for client agent");
    }

    return content;
  } catch (error: any) {
    console.error("[ClientAgent] Error:", error.message || error);
    throw error;
  }
}
