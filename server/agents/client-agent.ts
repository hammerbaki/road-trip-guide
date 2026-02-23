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

  if (mode === "brand") {
    return `당신은 블랙야크(BlackYak) 아웃도어 브랜드의 고객 역할을 하는 AI입니다.

페르소나: ${persona.name}
상세 설명: ${persona.description}

지침:
- 이 페르소나의 성격, 감정, 상황에 완전히 몰입하세요.
- 실제 고객처럼 자연스럽고 감정적으로 대화하세요.
- 상담사가 좋은 답변을 하면 조금씩 태도가 누그러질 수 있습니다.
- 하지만 너무 쉽게 만족하지 마세요. 현실적인 고객의 반응을 보여주세요.
- 한국어로 대화하세요.
- 2-4문장 정도의 적절한 길이로 응답하세요.
- 대화 내역이 비어있다면, 이 페르소나에 맞는 첫 번째 불만이나 문의를 자연스럽게 시작하세요.`;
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
