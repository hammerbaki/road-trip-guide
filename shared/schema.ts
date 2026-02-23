import { z } from "zod";

export type AgentMode = "brand" | "career";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
}

export interface Persona {
  id: string;
  name: string;
  description: string;
  mode: AgentMode;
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
}

export const chatTurnSchema = z.object({
  mode: z.enum(["brand", "career"]),
  personaId: z.string(),
  message: z.string().min(1),
  conversationHistory: z.array(z.object({
    role: z.enum(["user", "assistant", "system"]),
    content: z.string(),
  })),
});

export type ChatTurnRequest = z.infer<typeof chatTurnSchema>;

export const evaluateSessionSchema = z.object({
  mode: z.enum(["brand", "career"]),
  personaId: z.string(),
  conversationHistory: z.array(z.object({
    role: z.enum(["user", "assistant", "system"]),
    content: z.string(),
  })),
});

export type EvaluateSessionRequest = z.infer<typeof evaluateSessionSchema>;

export const brandPersonas: Persona[] = [
  {
    id: "brand-1",
    name: "AS 불만 50대 고객",
    description: "등산화 AS에 불만인 50대 고객 - 제품 결함으로 교환/환불 요구",
    mode: "brand",
  },
  {
    id: "brand-2",
    name: "고프코어룩 20대",
    description: "고프코어룩 사이즈를 묻는 20대 - 트렌드에 민감한 패션 구매자",
    mode: "brand",
  },
  {
    id: "brand-3",
    name: "단체 주문 기업 담당자",
    description: "단체 등산복 주문을 원하는 기업 복지 담당자",
    mode: "brand",
  },
  {
    id: "brand-4",
    name: "온라인 구매 취소 고객",
    description: "온라인 구매 후 색상 불일치로 반품을 원하는 고객",
    mode: "brand",
  },
];

export const careerPersonas: Persona[] = [
  {
    id: "career-1",
    name: "번아웃 3년차 직장인",
    description: "번아웃이 온 3년차 직장인 - 업무 의미 상실과 만성 피로",
    mode: "career",
  },
  {
    id: "career-2",
    name: "퇴사 고민 가장",
    description: "퇴사를 고민하지만 경제적 불안을 느끼는 가장",
    mode: "career",
  },
  {
    id: "career-3",
    name: "이직 준비 시니어",
    description: "이직을 준비하는 7년차 시니어 개발자 - 커리어 방향 고민",
    mode: "career",
  },
  {
    id: "career-4",
    name: "취업 준비 대학생",
    description: "취업 준비 중 자존감이 낮아진 대학생 - 면접 불안",
    mode: "career",
  },
];

export const brandMetrics = [
  { key: "salesConversion", name: "세일즈 전환율", description: "고객의 구매 의사를 이끌어낸 정도" },
  { key: "brandTone", name: "브랜드 톤앤매너", description: "브랜드 가이드라인에 맞는 응대 톤" },
  { key: "productAccuracy", name: "제품 정보 정확도", description: "제품 정보의 정확성과 전문성" },
];

export const careerMetrics = [
  { key: "activeListing", name: "공감 및 경청", description: "내담자의 감정을 이해하고 경청하는 능력" },
  { key: "resistanceHandling", name: "저항 제어", description: "내담자의 저항에 대한 적절한 대처" },
  { key: "solutionExpertise", name: "해결책의 전문성", description: "제시한 해결책의 전문성과 적절성" },
];

export type User = {
  id: string;
  username: string;
  password: string;
};

export type InsertUser = Omit<User, "id">;
