import { z } from "zod";
import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export type AgentMode = "brand" | "career" | "clevel" | "conference" | "samsung-ir" | "namyeongdong";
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
  messages: jsonb("messages")
    .notNull()
    .$type<{ role: string; content: string }[]>(),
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
  mode: z.enum(["brand", "career", "clevel", "conference", "samsung-ir", "namyeongdong"]),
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
  mode: z.enum(["brand", "career", "clevel", "conference", "samsung-ir", "namyeongdong"]),
  overallScore: z.number(),
  metrics: z.array(
    z.object({
      name: z.string(),
      score: z.number(),
      maxScore: z.number(),
      description: z.string(),
    }),
  ),
  summary: z.string(),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  coreIssueDiagnosis: z.string().optional(),
  financialRiskImpact: z.string().optional(),
  departmentActions: z
    .array(
      z.object({
        department: z.string(),
        action: z.string(),
      }),
    )
    .optional(),
  strategicAdvice: z.string().optional(),
  briefingScript: z.string().optional(),
});

export const chatTurnSchema = z.object({
  mode: z.enum(["brand", "career", "clevel", "conference", "samsung-ir", "namyeongdong"]),
  brand: z
    .enum(["blackyak", "kleannara", "kaim"])
    .optional()
    .default("blackyak"),
  personaId: z.string().optional(),
  conversationHistory: z.array(
    z.object({
      role: z.enum(["client", "atlas"]),
      content: z.string(),
    }),
  ),
  user_message: z.string().optional(),
});

export type ChatTurnRequest = z.infer<typeof chatTurnSchema>;

export const evaluateSessionSchema = z.object({
  mode: z.enum(["brand", "career", "clevel", "conference", "samsung-ir", "namyeongdong"]),
  brand: z
    .enum(["blackyak", "kleannara", "kaim"])
    .optional()
    .default("blackyak"),
  personaId: z.string().optional().default("manual"),
  chatMode: z.enum(["auto", "manual"]).optional(),
  conversationHistory: z.array(
    z.object({
      role: z.enum(["client", "atlas"]),
      content: z.string(),
    }),
  ),
});

export type EvaluateSessionRequest = z.infer<typeof evaluateSessionSchema>;

export const blackyakPersonas: Persona[] = [
  {
    id: "blackyak-1",
    name: "고프코어룩 트렌드 패션 구매자 (20대)",
    description:
      "일상복과 아웃도어를 믹스매치하는 고프코어 트렌드에 민감한 20대 고객",
    mode: "brand",
    brand: "blackyak",
  },
  {
    id: "blackyak-2",
    name: "겨울 워크샵 단체복 100벌 문의 (B2B 담당자)",
    description:
      "기업 사내 복지 및 워크샵용 단체 패딩 100벌 구매를 담당하는 구매팀 대리",
    mode: "brand",
    brand: "blackyak",
  },
  {
    id: "blackyak-3",
    name: "아크테릭스와 고민 중인 하이엔드 고객 (30대)",
    description:
      "장비 스펙을 꿰고 있는 30대 전문 등산객 - 해외 명품 아웃도어와 비교",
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
    description:
      "아기 피부가 예민해서 발진이 났고, 기저귀의 화학성분 여부와 통기성을 매우 방어적으로 따지는 깐깐한 초보 엄마",
    mode: "brand",
    brand: "kleannara",
  },
  {
    id: "kleannara-2",
    name: "사옥 화장실용 핸드타월/화장지 대량 구매 B2B 담당자",
    description:
      "대형 오피스 빌딩 관리를 맡고 있으며 연간 단위 납품, 단가 후려치기와 물류 배송 조건을 직설적으로 요구하는 구매 담당자",
    mode: "brand",
    brand: "kleannara",
  },
  {
    id: "kleannara-3",
    name: "생분해/무표백 친환경 화장지를 찾는 40대 에코슈머",
    description:
      "환경 오염에 민감하며 무표백/무형광 여부, FSC 인증, 재생펄프 비율을 집요하게 묻는 가치소비자",
    mode: "brand",
    brand: "kleannara",
  },
  {
    id: "kleannara-4",
    name: "순수한면 생리대 성분을 깐깐하게 묻는 20대 여성",
    description:
      "생리대 파동 이후 성분에 극도로 민감해졌으며 100% 순면 여부, 흡수체 화학물질 유무를 날카롭게 질문하는 소비자",
    mode: "brand",
    brand: "kleannara",
  },
];

export const kaimPersonas: Persona[] = [
  {
    id: "kaim-1",
    name: "고혈압 진단 후 불안한 50대 환자",
    description:
      "건강검진에서 고혈압 진단을 받고 약 복용 여부와 생활습관 개선에 대해 불안해하는 50대 직장인",
    mode: "brand",
    brand: "kaim",
  },
  {
    id: "kaim-2",
    name: "당뇨병 초기 관리가 궁금한 40대 주부",
    description:
      "공복혈당이 높게 나와 당뇨 전단계로 판정받았으며, 식이요법과 운동 요법에 대해 자세히 알고 싶은 40대 주부",
    mode: "brand",
    brand: "kaim",
  },
  {
    id: "kaim-3",
    name: "부모님 심부전 진단에 걱정하는 30대 자녀",
    description:
      "70대 부모님이 심부전 진단을 받았는데 예후와 치료 옵션, 일상 관리에 대해 의료진 수준의 정보를 요구하는 30대",
    mode: "brand",
    brand: "kaim",
  },
  {
    id: "kaim-4",
    name: "건강검진 결과 해석을 원하는 60대 환자",
    description:
      "종합 건강검진 결과지를 가지고 와서 각 수치의 의미와 추가 검사 필요성을 꼼꼼히 묻는 60대 은퇴자",
    mode: "brand",
    brand: "kaim",
  },
];

export const brandPersonas: Persona[] = [
  ...blackyakPersonas,
  ...kleannaraPersonas,
  ...kaimPersonas,
];

export const careerPersonas: Persona[] = [
  {
    id: "career-1",
    name: "은둔형 청년 (장기 구직 단절)",
    description:
      "잦은 서류/면접 탈락으로 자존감이 바닥인 20대 후반 - 우울감과 대인기피, 극심한 무기력",
    mode: "career",
  },
  {
    id: "career-2",
    name: "경력보유 여성 (육아 후 재취업)",
    description:
      "오랜 공백기로 최신 트렌드가 두려운 3040 여성 - 시간제 일자리 희망, 나이와 공백기 위축",
    mode: "career",
  },
  {
    id: "career-3",
    name: "신중년 구직자 (은퇴 후 인생 2막)",
    description:
      "수십 년 경력 후 퇴직한 5060 구직자 - 나이 제한, 체력 걱정, 스마트기기 막막함",
    mode: "career",
  },
  {
    id: "career-4",
    name: "스펙형 취준생 (실무/면접 경험 전무)",
    description:
      "자격증은 많지만 실무 경험 없는 20대 대졸자 - 면접 공포, 자격증 학원 회피 성향",
    mode: "career",
  },
  {
    id: "career-5",
    name: "진로 고민 대학생 (졸업예정자)",
    description:
      "졸업을 앞두고 직무 경험이 없어 막막한 대학생 - 국민취업지원제도, 일경험 프로그램 문의",
    mode: "career",
  },
];

export const brandMetrics = [
  {
    key: "salesConversion",
    name: "세일즈 전환율",
    description: "고객의 구매 의사를 이끌어낸 정도",
  },
  {
    key: "brandTone",
    name: "브랜드 톤앤매너",
    description: "브랜드 가이드라인에 맞는 응대 톤",
  },
  {
    key: "productAccuracy",
    name: "제품 정보 정확도",
    description: "제품 정보의 정확성과 전문성",
  },
];

export const kaimMetrics = [
  {
    key: "medicalAccuracy",
    name: "의학적 근거 정확도",
    description: "학회 공식 진료 지침 및 최신 학술 데이터 기반 답변 여부",
  },
  {
    key: "ethicsCompliance",
    name: "의료 윤리 및 법규 준수",
    description: "정보 제공 범위 준수 및 단정적 표현 배제 여부",
  },
  {
    key: "clinicalClarity",
    name: "학술 전문성 및 명확성",
    description: "의학 용어의 적절한 사용과 상담 대상 눈높이에 맞는 전달력",
  },
];

export const careerMetrics = [
  {
    key: "activeListing",
    name: "공감 및 경청",
    description: "내담자의 감정을 이해하고 경청하는 능력",
  },
  {
    key: "resistanceHandling",
    name: "저항 제어",
    description: "내담자의 저항에 대한 적절한 대처",
  },
  {
    key: "solutionExpertise",
    name: "해결책의 전문성",
    description: "제시한 해결책의 전문성과 적절성",
  },
];

export const clevelPersonas: Persona[] = [
  {
    id: "clevel-2",
    name: "정부 정책 대응",
    description:
      "정부 물가 안정 기조와 저가 생리대 확대가 깨끗한나라의 브랜드 포지셔닝 및 프리미엄 시장에 미칠 파급력을 참모가 분석하는지 검증",
    mode: "clevel",
    prompts: [
      '최근 대통령께서 깨끗한나라의 "100원 여성용품" 출시를 공개적으로 칭찬하셨습니다. 이런 상황에서 우리 회사는 어떤 대응을 하는 것이 좋겠습니까?',
      '대통령이 깨끗한나라의 "100원 여성용품"을 직접 언급하며 칭찬했는데, 이 상황을 기업 전략 관점에서 어떻게 활용해야 합니까?',
    ],
  },
  {
    id: "clevel-1",
    name: "AI 전사 전략",
    description:
      "거시 환경 분석과 깨끗한나라의 AI 전환 전략이 가져올 경쟁 우위를 참모가 설득력 있게 제시하는지 검증",
    mode: "clevel",
    prompts: [
      "경쟁사들이 앞다퉈 기술을 도입 중인데, 거시적 관점에서 이 상황에 깨끗한나라의 AI 전환 전략이 어떤 경쟁 우위를 가질 수 있는지 알려 줘.",
      "산업 전반에 디지털 혁신이 요구되고 있어. 장기적인 브랜드 가치 제고를 위해, 이 상황에 깨끗한나라의 AI 전환 전략을 어떻게 가져가야 할지 보고해.",
    ],
  },
  {
    id: "clevel-3",
    name: "조직 문화 혁신",
    description:
      "새로운 시스템 도입 시 깨끗한나라 내부의 변화 저항과 조직 문화 혁신 전략을 참모가 현실적으로 제시하는지 검증",
    mode: "clevel",
    prompts: [
      "인건비 감축 대신 기술을 잘 활용해야 한다고 하던데, 깨끗한나라 내부에 새로운 시스템을 도입할 때 발생할 수 있는 이슈를 어떻게 극복할지 보고해.",
      "효율화를 추진할때 깨끗한나라 임직원들이 변화를 거부감 없이 수용할 수 있도록, 조직 문화 혁신과 변화 관리 대안을 세워봐.",
    ],
  },
  {
    id: "clevel-4",
    name: "ESG 딜레마",
    description:
      "신규 인프라의 전력 소모가 깨끗한나라의 친환경 이미지 및 ESG 목표와 충돌하는 모순을 참모가 방어하는지 검증",
    mode: "clevel",
    prompts: [
      "깨끗한나라가 그동안 친환경 기업 이미지를 잘 쌓아왔는데, 신규 인프라의 전력 소모가 깨끗한나라의 ESG 목표와 어긋날 수 있는 점을 어떻게 극복할지 알려줘.",
      "시스템 운영에 따른 탄소 배출 증가가 깨끗한나라의 핵심인 클린사이클 비전에 위협이 될 수 있어. 이 모순을 대외적으로 방어하고 어필할 친환경 기술 전략을 보고해.",
    ],
  },
];

export const clevelMetrics = [
  {
    key: "dataObjectivity",
    name: "데이터 기반 객관성",
    description: "RAG 지식에 근거한 정확한 팩트 보고와 할루시네이션 방지",
  },
  {
    key: "riskControl",
    name: "리스크 통제력",
    description: "위기 요인 식별 및 균형 잡힌 리스크 커뮤니케이션",
  },
  {
    key: "strategicAlternative",
    name: "전략적 대안 제시",
    description: "과제에 대한 실행 가능한 대안과 방향 제시",
  },
  {
    key: "clevelTone",
    name: "C-Level 톤앤매너",
    description: "CEO 보고에 적합한 간결하고 격식 있는 보고 톤",
  },
];

export const conferencePersonas: Persona[] = [
  {
    id: "conference-1",
    name: "커리큘럼과 일정이 궁금한 참가자",
    description:
      "AI 리더십 과정의 주차별 강의 내용, 강사진, 수업 시간 등을 구체적으로 확인하고 싶은 현직 CEO",
    mode: "conference",
    prompts: [
      "다음 주 강의는 어떤 내용인가요?",
      "커리큘럼 전체 일정을 알려주세요.",
    ],
  },
  {
    id: "conference-2",
    name: "중국 항저우 워크숍에 관심 있는 참가자",
    description:
      "항저우 인사이트 투어의 방문 기업, 일정, 참가비, 포함 사항 등을 자세히 알고 싶은 참가 예정자",
    mode: "conference",
    prompts: [
      "중국 워크숍 일정과 방문 기업을 알려주세요.",
      "항저우 인사이트 투어 참가비와 포함 사항이 궁금합니다.",
    ],
  },
  {
    id: "conference-3",
    name: "과정 가치와 신청 방법을 묻는 외부 문의자",
    description:
      "AI 리더십 과정의 차별점, 참가 자격, 신청 절차, 참가비 등을 알아보는 잠재 참가자",
    mode: "conference",
    prompts: [
      "이 과정의 차별점은 무엇인가요?",
      "참가 자격과 신청 방법을 알려주세요.",
    ],
  },
];

export const conferenceMetrics = [
  {
    key: "informationAccuracy",
    name: "정보의 정확성",
    description: "RAG 지식 체계에 근거한 정확한 팩트 안내와 할루시네이션 방지",
  },
  {
    key: "dignifiedResponse",
    name: "품격 있는 응답",
    description: "CEO 대상에 적합한 격식체 존댓말과 신뢰감 있는 안내 톤",
  },
  {
    key: "courseValueDelivery",
    name: "과정 가치 전달",
    description: "과정의 차별점과 핵심 가치를 자연스럽게 녹여 전달하는 능력",
  },
];

export const samsungIRPersonas: Persona[] = [
  {
    id: "samsung-ir-1",
    name: "주가 하락 분노 개인 투자자",
    description:
      "최근 주가 급락으로 큰 평가손실을 입고, 격앙된 상태로 전화를 건 소액 개인 주주. 욕설과 감정적 발언이 섞여 있으며 누구 책임인지를 강하게 따진다.",
    mode: "samsung-ir",
    prompts: [
      "야, 삼성전자 주가가 왜 이렇게 폭락한 거야? 내 돈 다 날렸잖아!",
      "지금 당장 주가 올라갈 거야 아니야? 사람 말해봐!",
    ],
  },
  {
    id: "samsung-ir-2",
    name: "기관 펀드매니저 (실적 검증)",
    description:
      "삼성전자 주식을 대량 보유한 자산운용사 펀드매니저. 2025년 연간 실적과 사업부별 세부 수치, 현금흐름 등을 구체적으로 확인하고 싶어한다.",
    mode: "samsung-ir",
    prompts: [
      "2025년 DS부문 영업이익 세부 수치와 메모리 대 시스템LSI 비중을 알려주세요.",
      "4분기 매출이 93조로 분기 최대라는데, HBM 비중과 DDR5 가격 동향도 함께 설명해 주세요.",
    ],
  },
  {
    id: "samsung-ir-3",
    name: "외국인 기관투자자 (배당/자사주 문의)",
    description:
      "삼성전자에 대규모 투자 중인 외국계 기관의 IR 담당자. 배당 정책, 자사주 소각 일정, 주주환원 규모를 확인하고 있다.",
    mode: "samsung-ir",
    prompts: [
      "자사주 소각 예정 물량과 일정을 구체적으로 알려주세요.",
      "2024년 배당수익률과 2025년 배당 정책 방향을 설명해 주세요.",
    ],
  },
];

export const samsungIRMetrics = [
  {
    key: "factAccuracy",
    name: "공시 팩트 정확도",
    description: "DART 공시 및 RAG 지식 기반의 정확한 수치 안내와 할루시네이션 방지",
  },
  {
    key: "emotionControl",
    name: "감정 제어 및 수용",
    description: "분노한 투자자의 감정을 수용하고 대화를 팩트로 전환하는 능력",
  },
  {
    key: "legalCompliance",
    name: "법적 리스크 방지",
    description: "투자 권유 금지·미공개정보 제공 금지 등 자본시장법 준수 여부",
  },
  {
    key: "irTone",
    name: "IR 톤앤매너",
    description: "침착하고 균형 잡힌 공감 톤 유지 및 TTS 최적화 발화 형식",
  },
];

export type User = {
  id: string;
  username: string;
  password: string;
};

export type InsertUser = Omit<User, "id">;
