import { brandPersonas } from "../../shared/schema";

interface ChatContext {
  personaId: string;
  message: string;
  conversationHistory: { role: string; content: string }[];
}

const brandResponses: Record<string, string[]> = {
  "brand-1": [
    "고객님, 먼저 불편을 드려 진심으로 사과드립니다. 등산화 AS 관련하여 정확히 어떤 부분에서 문제가 발생했는지 자세히 말씀해 주시겠어요? 저희가 최대한 빠르게 도와드리겠습니다.",
    "네, 충분히 이해합니다. 해당 제품의 구매일과 모델명을 확인해주시면, 무상 수리 또는 교환 가능 여부를 바로 안내해드리겠습니다. 블랙야크는 고객 만족을 최우선으로 생각합니다.",
    "확인 감사합니다. 해당 건은 품질 보증 기간 내이므로, 무상 교환 처리가 가능합니다. 가까운 매장 방문 또는 택배 수거 중 편하신 방법을 선택해주세요.",
    "교환 절차가 완료되었습니다. 새 제품은 2-3 영업일 내에 받으실 수 있습니다. 추가로 불편하신 점이 있으시면 언제든 연락 주세요. 블랙야크를 이용해 주셔서 감사합니다.",
  ],
  "brand-2": [
    "안녕하세요! 고프코어룩에 관심을 가져주셔서 감사합니다. 어떤 아이템을 찾고 계신가요? 저희 블랙야크의 최신 고프코어 컬렉션을 안내해드릴게요.",
    "좋은 선택이세요! 해당 제품은 오버핏 디자인으로, 평소 사이즈보다 한 사이즈 다운을 추천드려요. 키와 체중을 알려주시면 더 정확한 사이즈를 추천해드릴 수 있습니다.",
    "170cm / 60kg 기준으로 M사이즈를 추천드립니다. 요즘 트렌드에 맞는 릴렉스드 핏이 나오면서도 깔끔한 실루엣을 유지할 수 있어요. 이 제품은 현재 온라인 단독 10% 할인 중이기도 합니다!",
    "네, 온라인 주문 시 무료배송이고 교환/반품도 무료입니다. 혹시 다른 코디 추천이 필요하시면 말씀해주세요. 고프코어룩에 잘 어울리는 팬츠와 액세서리도 함께 추천드릴 수 있어요!",
  ],
  "brand-3": [
    "안녕하세요! 단체 주문 문의 감사합니다. 몇 벌 정도 필요하신지, 그리고 어떤 용도(등산, 트레킹, 워크숍 등)로 사용하실 예정인지 알려주시면 최적의 상품을 추천해드리겠습니다.",
    "30벌 이상 단체 주문 시 15% 할인이 적용되며, 기업 로고 자수 서비스도 무료로 제공됩니다. 원하시는 색상과 사이즈 분포를 알려주시면 견적서를 바로 준비해드리겠습니다.",
    "견적서를 이메일로 발송해드리겠습니다. 결제는 세금계산서 발행도 가능하며, 배송은 주문 확정 후 7-10 영업일 정도 소요됩니다. 추가 문의사항이 있으시면 담당자 직통번호를 안내해드릴까요?",
  ],
  "brand-4": [
    "고객님, 색상 불일치로 불편을 드려 죄송합니다. 모니터 환경에 따라 실제 색상과 차이가 있을 수 있는 점 양해 부탁드립니다. 반품 절차를 바로 안내해드리겠습니다.",
    "주문번호를 확인해주시면, 무료 반품 택배 접수를 바로 진행해드리겠습니다. 원하시는 색상으로 교환도 가능하며, 이 경우 추가 비용은 발생하지 않습니다.",
    "반품 접수가 완료되었습니다. 택배 기사님이 내일 오전 중 방문 예정입니다. 환불은 제품 회수 후 1-2 영업일 내에 처리됩니다. 다른 도움이 필요하시면 언제든 말씀해주세요.",
  ],
};

export async function getBrandAgentResponse(ctx: ChatContext): Promise<string> {
  // NOTE: 모드별 지식 기반(Knowledge Base) 연결 위치
  // 향후 FAISS 기반 RAG 파이프라인으로 브랜드 제품 정보 문서를 로드할 수 있도록 여기에 연결

  // Mock: 외부 API (https://api.dummy.com/brand) 대신 가짜 응답 반환
  const responseIndex = Math.floor(ctx.conversationHistory.filter(m => m.role === "assistant").length);
  const personaResponses = brandResponses[ctx.personaId] || brandResponses["brand-1"];
  const response = personaResponses[Math.min(responseIndex, personaResponses.length - 1)];

  // 실제 구현 시 외부 API 호출:
  // const res = await fetch("https://api.dummy.com/brand", { method: "POST", body: JSON.stringify(ctx) });
  // return await res.json();

  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 400));
  return response;
}
