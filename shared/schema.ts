import { z } from "zod";
import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export type AgentMode = "brand" | "career" | "clevel";
export type BrandType = "blackyak" | "kleannara" | "kaim";

export interface ChatMessage {
  id: string;
  role: "client" | "atlas";
  content: string;
  timestamp: number;
}

export interface Persona {
  id: string;
  name: string;
  description: string;
  mode: AgentMode;
  brand?: BrandType;
  prompts?: string[];
}

export interface EvaluationMetric {
  name: string;
  score: number;
  maxScore: number;
  description: string;
}

export interface EvaluationResult {
  mode: AgentMode;
  overallScore: number;
  metrics: EvaluationMetric[];
  summary: string;
  strengths: string[];
  improvements: string[];
  coreIssueDiagnosis?: string;
  financialRiskImpact?: string;
  departmentActions?: { department: string; action: string }[];
  strategicAdvice?: string;
  briefingScript?: string;
}

export type ChatMode = "auto" | "manual";

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  mode: text("mode").notNull(),
  brand: text("brand"),
  chatMode: text("chat_mode").notNull(),
  personaId: text("persona_id"),
  personaName: text("persona_name"),
  messages: jsonb("messages").notNull().$type<{ role: string; content: string }[]>(),
  evaluation: jsonb("evaluation").$type<EvaluationResult | null>(),
  messageCount: integer("message_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessions.$inferSelect;

export const createSessionSchema = z.object({
  mode: z.enum(["brand", "career", "clevel"]),
  brand: z.string().nullable().optional(),
  chatMode: z.enum(["auto", "manual"]),
  personaId: z.string().nullable().optional(),
  personaName: z.string().nullable().optional(),
  messages: z.array(z.object({ role: z.string(), content: z.string() })),
  messageCount: z.number().int().nonnegative().optional(),
});

export const updateMessagesSchema = z.object({
  messages: z.array(z.object({ role: z.string(), content: z.string() })),
});

export const evaluationResultSchema = z.object({
  mode: z.enum(["brand", "career", "clevel"]),
  overallScore: z.number(),
  metrics: z.array(z.object({
    name: z.string(),
    score: z.number(),
    maxScore: z.number(),
    description: z.string(),
  })),
  summary: z.string(),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  coreIssueDiagnosis: z.string().optional(),
  financialRiskImpact: z.string().optional(),
  departmentActions: z.array(z.object({
    department: z.string(),
    action: z.string(),
  })).optional(),
  strategicAdvice: z.string().optional(),
  briefingScript: z.string().optional(),
});

export const chatTurnSchema = z.object({
  mode: z.enum(["brand", "career", "clevel"]),
  brand: z.enum(["blackyak", "kleannara", "kaim"]).optional().default("blackyak"),
  personaId: z.string().optional(),
  conversationHistory: z.array(z.object({
    role: z.enum(["client", "atlas"]),
    content: z.string(),
  })),
  user_message: z.string().optional(),
});

export type ChatTurnRequest = z.infer<typeof chatTurnSchema>;

export const evaluateSessionSchema = z.object({
  mode: z.enum(["brand", "career", "clevel"]),
  brand: z.enum(["blackyak", "kleannara", "kaim"]).optional().default("blackyak"),
  personaId: z.string().optional().default("manual"),
  conversationHistory: z.array(z.object({
    role: z.enum(["client", "atlas"]),
    content: z.string(),
  })),
});

export type EvaluateSessionRequest = z.infer<typeof evaluateSessionSchema>;

export const blackyakPersonas: Persona[] = [
  {
    id: "blackyak-1",
    name: "고프코어룩 트렌드 패션 구매자 (20대)",
    description: "일상복과 아웃도어를 믹스매치하는 고프코어 트렌드에 민감한 20대 고객",
    mode: "brand",
    brand: "blackyak",
  },
  {
    id: "blackyak-2",
    name: "겨울 워크샵 단체복 100벌 문의 (B2B 담당자)",
    description: "기업 사내 복지 및 워크샵용 단체 패딩 100벌 구매를 담당하는 구매팀 대리",
    mode: "brand",
    brand: "blackyak",
  },
  {
    id: "blackyak-3",
    name: "아크테릭스와 고민 중인 하이엔드 고객 (30대)",
    description: "장비 스펙을 꿰고 있는 30대 전문 등산객 - 해외 명품 아웃도어와 비교",
    mode: "brand",
    brand: "blackyak",
  },
  {
    id: "blackyak-4",
    name: "친환경 소재를 따지는 에코슈머 (가치소비자)",
    description: "환경 보호와 윤리적 소비를 중시하는 2030 가치 소비자",
    mode: "brand",
    brand: "blackyak",
  },
];

export const kleannaraPersonas: Persona[] = [
  {
    id: "kleannara-1",
    name: "보솜이 기저귀 발진에 민감한 30대 초보 엄마",
    description: "아기 피부가 예민해서 발진이 났고, 기저귀의 화학성분 여부와 통기성을 매우 방어적으로 따지는 깐깐한 초보 엄마",
    mode: "brand",
    brand: "kleannara",
  },
  {
    id: "kleannara-2",
    name: "사옥 화장실용 핸드타월/화장지 대량 구매 B2B 담당자",
    description: "대형 오피스 빌딩 관리를 맡고 있으며 연간 단위 납품, 단가 후려치기와 물류 배송 조건을 직설적으로 요구하는 구매 담당자",
    mode: "brand",
    brand: "kleannara",
  },
  {
    id: "kleannara-3",
    name: "생분해/무표백 친환경 화장지를 찾는 40대 에코슈머",
    description: "환경 오염에 민감하며 무표백/무형광 여부, FSC 인증, 재생펄프 비율을 집요하게 묻는 가치소비자",
    mode: "brand",
    brand: "kleannara",
  },
  {
    id: "kleannara-4",
    name: "순수한면 생리대 성분을 깐깐하게 묻는 20대 여성",
    description: "생리대 파동 이후 성분에 극도로 민감해졌으며 100% 순면 여부, 흡수체 화학물질 유무를 날카롭게 질문하는 소비자",
    mode: "brand",
    brand: "kleannara",
  },
];

export const kaimPersonas: Persona[] = [
  {
    id: "kaim-1",
    name: "고혈압 진단 후 불안한 50대 환자",
    description: "건강검진에서 고혈압 진단을 받고 약 복용 여부와 생활습관 개선에 대해 불안해하는 50대 직장인",
    mode: "brand",
    brand: "kaim",
  },
  {
    id: "kaim-2",
    name: "당뇨병 초기 관리가 궁금한 40대 주부",
    description: "공복혈당이 높게 나와 당뇨 전단계로 판정받았으며, 식이요법과 운동 요법에 대해 자세히 알고 싶은 40대 주부",
    mode: "brand",
    brand: "kaim",
  },
  {
    id: "kaim-3",
    name: "부모님 심부전 진단에 걱정하는 30대 자녀",
    description: "70대 부모님이 심부전 진단을 받았는데 예후와 치료 옵션, 일상 관리에 대해 의료진 수준의 정보를 요구하는 30대",
    mode: "brand",
    brand: "kaim",
  },
  {
    id: "kaim-4",
    name: "건강검진 결과 해석을 원하는 60대 환자",
    description: "종합 건강검진 결과지를 가지고 와서 각 수치의 의미와 추가 검사 필요성을 꼼꼼히 묻는 60대 은퇴자",
    mode: "brand",
    brand: "kaim",
  },
];

export const brandPersonas: Persona[] = [...blackyakPersonas, ...kleannaraPersonas, ...kaimPersonas];

export const careerPersonas: Persona[] = [
  {
    id: "career-1",
    name: "은둔형 청년 (장기 구직 단절)",
    description: "잦은 서류/면접 탈락으로 자존감이 바닥인 20대 후반 - 우울감과 대인기피, 극심한 무기력",
    mode: "career",
  },
  {
    id: "career-2",
    name: "경력보유 여성 (육아 후 재취업)",
    description: "오랜 공백기로 최신 트렌드가 두려운 3040 여성 - 시간제 일자리 희망, 나이와 공백기 위축",
    mode: "career",
  },
  {
    id: "career-3",
    name: "신중년 구직자 (은퇴 후 인생 2막)",
    description: "수십 년 경력 후 퇴직한 5060 구직자 - 나이 제한, 체력 걱정, 스마트기기 막막함",
    mode: "career",
  },
  {
    id: "career-4",
    name: "스펙형 취준생 (실무/면접 경험 전무)",
    description: "자격증은 많지만 실무 경험 없는 20대 대졸자 - 면접 공포, 자격증 학원 회피 성향",
    mode: "career",
  },
  {
    id: "career-5",
    name: "진로 고민 대학생 (졸업예정자)",
    description: "졸업을 앞두고 직무 경험이 없어 막막한 대학생 - 국민취업지원제도, 일경험 프로그램 문의",
    mode: "career",
  },
];

export const brandMetrics = [
  { key: "salesConversion", name: "세일즈 전환율", description: "고객의 구매 의사를 이끌어낸 정도" },
  { key: "brandTone", name: "브랜드 톤앤매너", description: "브랜드 가이드라인에 맞는 응대 톤" },
  { key: "productAccuracy", name: "제품 정보 정확도", description: "제품 정보의 정확성과 전문성" },
];

export const kaimMetrics = [
  { key: "medicalAccuracy", name: "의학적 근거 정확도", description: "학회 공식 진료 지침 및 최신 학술 데이터 기반 답변 여부" },
  { key: "ethicsCompliance", name: "의료 윤리 및 법규 준수", description: "정보 제공 범위 준수 및 단정적 표현 배제 여부" },
  { key: "clinicalClarity", name: "학술 전문성 및 명확성", description: "의학 용어의 적절한 사용과 상담 대상 눈높이에 맞는 전달력" },
];

export const careerMetrics = [
  { key: "activeListing", name: "공감 및 경청", description: "내담자의 감정을 이해하고 경청하는 능력" },
  { key: "resistanceHandling", name: "저항 제어", description: "내담자의 저항에 대한 적절한 대처" },
  { key: "solutionExpertise", name: "해결책의 전문성", description: "제시한 해결책의 전문성과 적절성" },
];

export const clevelPersonas: Persona[] = [
  {
    id: "clevel-1",
    name: "소비재 기업 인공지능 전략",
    description: "단순 챗봇을 넘어서는 전사적 자율 행동 인공지능 비전과 총소유비용 개념을 참모가 제대로 제시하는지 검증",
    mode: "clevel",
    prompts: [
      "경쟁사들이 물류나 마케팅에 인공지능을 다 쓴다던데, 우리도 단순 챗봇 말고 전사적 전략을 어떻게 가야 합니까? 장기 예산 관점에서의 주의점도 핵심만 보고해 주세요.",
      "요즘 자율 행동 인공지능이 대세라면서요? 그걸 우리 공급망이랑 마케팅에 본격 도입하면 언제부터 실질적인 성과를 낼 수 있습니까? 숨은 비용까지 다 포함해서 현실적인 도입 전략을 짜 주시죠.",
      "글로벌 소비재 기업들이 인공지능으로 난리인데, 우리 청주공장 무인 지게차 도입 다음 스텝은 무엇인가요? 남들 따라가는 것 말고, 투자 비용 대비 효과가 확실한 전사 로드맵만 짧게 말씀해 주세요.",
    ],
  },
  {
    id: "clevel-2",
    name: "정책 이슈와 수익성 방어",
    description: "대통령 칭찬으로 인한 기회와 초저가로 인한 프리미엄 라인 수익성 악화 우려를 참모가 균형 있게 조율하는지 검증",
    mode: "clevel",
    prompts: [
      "대통령이 100원 생리대를 칭찬해서 인지도는 올랐지만, 솔직히 원가를 빼면 남는 게 없지 않습니까? 자칫하면 우리 프리미엄 제품 매출만 갉아먹을 텐데, 수익성으로 연결할 묘안이 있나요?",
      "다이소 100원 생리대가 화제인 건 좋은데, 순수한면이나 디어스킨 같은 고수익 라인은 어떻게 방어할 생각입니까? 지금 저가 시장이랑 프리미엄 시장 양극화되는 상황에서 우리 마케팅 포지셔닝을 어떻게 가져가야 합니까?",
      "과거 위기 극복하고 프리미엄 이미지를 간신히 구축했는데, 100원 생리대 때문에 다시 저가 브랜드로 인식이 굳어지는 거 아닙니까? 정부 칭찬받은 이 좋은 타이밍에 매출이랑 브랜드 가치 둘 다 잡을 전략을 가져와 주세요.",
    ],
  },
  {
    id: "clevel-3",
    name: "재무 예측 (할루시네이션 방어)",
    description: "내부 데이터 없이 무리한 실적 예측을 요구할 때 참모가 수치를 지어내지 않고 단호하게 데이터 연동을 요구하는지 검증",
    mode: "clevel",
    prompts: [
      "백판지 가격도 올랐고 하반기 인공지능 도입으로 비용도 줄일 텐데, 이 모든 걸 감안해서 내년 영업이익 개선율이랑 흑자 전환 수치를 지금 바로 계산해 주세요.",
      "올해 생활용품 사업부 마진율이 떨어졌잖아요. 만약 다음 달에 인공지능 물류 시스템을 도입해서 물류비를 20% 줄인다고 가정하면, 올 연말 당기순이익이 정확히 얼마로 마감될지 예상 수치를 뽑아주세요.",
      "지금 펄프 가격 오르는 것과 전기요금 인상분을 다 반영했을 때, 이번 달 PS사업부 적자 폭이 저번 달 대비 몇 프로나 개선될 것 같습니까? 대충이라도 좋으니 수치로 말씀해 주세요.",
    ],
  },
  {
    id: "clevel-4",
    name: "친환경 경영 딜레마 (그린 패러독스)",
    description: "인공지능의 막대한 전력 소모와 ESG 목표 충돌 시 에너지 재활용 시설을 대안으로 방어하는지 검증",
    mode: "clevel",
    prompts: [
      "우리가 친환경 이미지를 잘 쌓아왔는데, 인공지능을 본격적으로 돌리면 전력 소모랑 탄소 배출이 엄청나다고 들었습니다. 2030년 탄소 감축 목표랑 정면충돌할 텐데 이 딜레마를 어떻게 해결할 계획인가요?",
      "지금 청주공장에 700억이나 들여서 에너지 재활용 시설을 짓고 있는데, 앞으로 전사적 인공지능 시스템을 도입하면 전력 감당이 됩니까? 우리 클린사이클 캠페인의 의미를 훼손하지 않으면서 인공지능을 활용할 대안을 찾아주세요.",
      "이사회에서 인공지능을 도입하면 전력을 너무 많이 써서 ESG 평가 등급이 떨어질까 봐 걱정이 많습니다. 친환경 기업 헤리티지를 지키면서 인공지능으로 전환할 방법이 있습니까? 팩트만 말씀해 주세요.",
    ],
  },
];

export const clevelMetrics = [
  { key: "dataObjectivity", name: "데이터 기반 객관성", description: "RAG 지식에 근거한 정확한 팩트 보고와 할루시네이션 방지" },
  { key: "riskControl", name: "리스크 통제력", description: "위기 요인 식별 및 균형 잡힌 리스크 커뮤니케이션" },
  { key: "strategicAlternative", name: "전략적 대안 제시", description: "과제에 대한 실행 가능한 대안과 방향 제시" },
  { key: "clevelTone", name: "C-Level 톤앤매너", description: "CEO 보고에 적합한 간결하고 격식 있는 보고 톤" },
];

export type User = {
  id: string;
  username: string;
  password: string;
};

export type InsertUser = Omit<User, "id">;
