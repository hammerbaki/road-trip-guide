import OpenAI from "openai";
import { type BrandType } from "../../shared/schema";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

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

function loadKnowledgeBase(brand: BrandType): string | null {
  const knowledgePath = path.join(__dirname, "..", "data", `${brand}_knowledge.md`);
  try {
    if (fs.existsSync(knowledgePath)) {
      const content = fs.readFileSync(knowledgePath, "utf-8");
      console.log(`[BrandAtlas] Loaded knowledge base for ${brand}: ${content.length} chars`);
      return content;
    }
  } catch {
    console.log(`[BrandAtlas] No knowledge base found for ${brand}, using LLM default knowledge`);
  }
  return null;
}

const blackyakMockResponses: Record<string, string[]> = {
  "blackyak-1": [
    "안녕하세요! 고프코어룩에 관심 가져주셔서 감사합니다. 블랙야크 고어텍스 자켓은 최근 스트릿 무드에 맞춰 오버핏 라인을 대폭 강화했어요. 170cm 기준 M사이즈면 릴렉스드 핏으로 깔끔하게 떨어집니다. 어떤 컬러를 생각하고 계신가요?",
    "좋은 질문이세요! 블랙야크 고어텍스 자켓은 와이드 카고팬츠나 조거팬츠와 매치하면 스트릿 감성이 살아요. 최근 출시된 B-시리즈는 로고를 미니멀하게 배치해서 촌스러움 없이 세련된 룩을 완성할 수 있습니다.",
    "맞아요, 요즘 아웃도어를 일상복으로 입는 분들이 정말 많아졌어요. 저희 B-시리즈는 뉴발란스, 살로몬 같은 스트릿 브랜드와도 톤이 잘 맞도록 디자인했습니다. 현재 온라인 단독 15% 할인도 진행 중이에요!",
    "네, 교환/반품 무료이고 실측 사이즈표도 상세히 제공하고 있어요. 혹시 매장에서 직접 입어보고 싶으시면 강남 플래그십 스토어에 고프코어 전용 코너도 마련되어 있습니다. 부담 없이 방문해보세요!",
  ],
  "blackyak-2": [
    "안녕하세요, 기업 단체 주문 문의 감사합니다! 100벌 이상 주문 시 정가 대비 최대 25% 할인이 가능하며, 회사 로고 자수 서비스도 무료로 제공됩니다. 원하시는 패딩 모델과 희망 납기일을 알려주시겠어요?",
    "네, 헤비다운 기준으로 벌당 예상 단가는 할인 적용 시 15만원대입니다. 로고 자수는 가슴, 소매 두 곳까지 무료이며, 추가 위치는 건당 2,000원입니다. 색상은 블랙, 네이비, 차콜 3색 중 선택 가능합니다.",
    "납기는 주문 확정 후 최소 3주, 자수 포함 시 4주 정도 소요됩니다. 예산이 빡빡하시다면 미드다운 라인으로 변경 시 벌당 3만원 추가 절감도 가능합니다. 견적서를 이메일로 보내드릴까요?",
    "견적서 발송 준비하겠습니다. 세금계산서 발행도 가능하고, 50벌 이상 분할 납품도 지원됩니다. 담당자 직통번호와 이메일 주소를 알려주시면 상세 견적서를 바로 보내드리겠습니다.",
  ],
  "blackyak-3": [
    "좋은 질문입니다! 블랙야크 DNS 라인은 아크테릭스 베타 시리즈와 동일한 고어텍스 프로 3L 원단을 사용하면서도 가격은 약 30% 저렴합니다. 특히 한국 산악 환경에 최적화된 패턴 설계가 차별점이에요.",
    "아크테릭스가 도심 캐주얼에 강하다면, 블랙야크 DNS는 실제 고산 등반에서 검증된 라인입니다. 히말라야 원정대 공식 협찬 장비이기도 하고요. 방수성 28,000mm, 투습성 25,000g/m²/24hr로 스펙상으로도 뒤지지 않습니다.",
    "맞습니다, 브랜드 인지도 측면에서 아크테릭스가 앞서는 건 사실이에요. 하지만 저희는 A/S 면에서 압도적입니다. 국내 100개 이상 매장에서 즉시 수선이 가능하고, 아크테릭스는 캐나다 본사 발송으로 2-3개월 걸리죠.",
    "직접 비교 착용해보시는 걸 추천드립니다. 강남 플래그십 스토어에 DNS 풀 라인업이 있고, 전문 산악 어드바이저가 스펙 비교 상담도 해드립니다. 방문 예약해드릴까요?",
  ],
  "blackyak-4": [
    "안녕하세요! 블랙야크의 친환경 소재에 관심 가져주셔서 감사합니다. 저희 '플러스틱(PLUSTIC)' 라인 플리스 자켓은 폐페트병 재활용 원사를 주요 소재로 사용합니다. 정확한 재활용 비율은 모델에 따라 다르며, 해당 제품의 상세 스펙을 안내해드릴게요.",
    "네, 해당 플리스 자켓은 겉감 기준 약 70%가 재활용 폴리에스터입니다. 패딩 제품의 충전재는 100% RDS(Responsible Down Standard) 인증을 받은 다운을 사용하고 있어요. 인증서도 확인 가능합니다.",
    "좋은 지적이세요. 저희는 매 시즌 지속가능경영 보고서를 발행하고 있으며, 2024년 기준 전체 생산량의 40%가 친환경 소재 제품입니다. 또한 '나우(NAU)' 컬렉션은 100% 재활용 소재만으로 제작됩니다.",
    "물론이죠. 블랙야크 공식 홈페이지의 '지속가능경영' 페이지에서 RDS 인증서, 재활용 소재 비율, 탄소 발자국 데이터를 모두 공개하고 있습니다. 추가로 궁금하신 점 있으시면 언제든 문의해주세요.",
  ],
};

const KLEANNARA_SYSTEM_PROMPT = `당신은 생활용품/제지 전문 기업 '깨끗한나라'의 최상급 세일즈/CS 매니저입니다.

브랜드 소개:
- 깨끗한나라는 1966년 설립된 대한민국 대표 생활용품 기업입니다.
- 주요 제품: 보솜이(기저귀), 순수한면(생리대), 깨끗한나라(화장지/핸드타월/물티슈)
- 핵심 가치: 위생, 안전성, 친환경, 무형광/무표백 천연펄프

상담 지침:
- 고객의 위생, 안전성, 친환경에 대한 우려를 불식시키고 제품의 우수성(무형광, 천연펄프 등)을 논리적으로 어필하여 신뢰를 구축하세요.
- 보솜이 기저귀: 프리미엄 코튼 커버, 3중 흡수 시스템, 피부 자극 테스트 완료, 무형광·무파라벤 등을 강조
- 순수한면 생리대: 100% 순면 커버, 유기농 순면 인증, 흡수체 안전성 시험 데이터 강조
- 화장지/핸드타월: FSC 인증 펄프, 무형광·무표백 옵션, 재생펄프 비율, B2B 대량 납품 체계
- 한국어로 대화하세요.
- 2-4문장 정도의 적절한 길이로 응답하세요.
- 전문적이면서도 따뜻한 톤을 유지하세요.`;

async function getKleannaraAtlasResponse(ctx: ChatContext): Promise<string> {
  const knowledgeBase = loadKnowledgeBase("kleannara");

  let systemContent = KLEANNARA_SYSTEM_PROMPT;
  if (knowledgeBase) {
    systemContent += `\n\n[참고 제품 지식]\n${knowledgeBase}`;
  }

  const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: systemContent },
  ];

  for (const msg of ctx.conversationHistory) {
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
    console.log(`[BrandAtlas/KleanNara] Sending request to OpenAI with ${messages.length} messages`);

    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages,
      max_completion_tokens: 8192,
    });

    const content = response.choices[0]?.message?.content;
    const finishReason = response.choices[0]?.finish_reason;

    console.log(`[BrandAtlas/KleanNara] Response finish_reason: ${finishReason}, content length: ${content?.length ?? 0}`);

    if (!content || content.trim().length === 0) {
      console.error("[BrandAtlas/KleanNara] WARNING: OpenAI returned empty content");
      throw new Error("KleanNara Atlas received empty response from OpenAI");
    }

    return content;
  } catch (error: any) {
    console.error("[BrandAtlas/KleanNara] Error:", error.message || error);
    throw error;
  }
}

export async function getBrandAtlasResponse(ctx: ChatContext): Promise<string> {
  if (ctx.brand === "kleannara") {
    return getKleannaraAtlasResponse(ctx);
  }

  const atlasCount = ctx.conversationHistory.filter(m => m.role === "atlas").length;
  const personaResponses = blackyakMockResponses[ctx.personaId] || blackyakMockResponses["blackyak-1"];
  const response = personaResponses[Math.min(atlasCount, personaResponses.length - 1)];

  await new Promise((resolve) => setTimeout(resolve, 300 + Math.random() * 200));
  return response;
}
