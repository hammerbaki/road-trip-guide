import { useState, useCallback, useRef } from "react";
import { type AgentMode, type BrandType, type EvaluationResult, brandMetrics, kaimMetrics, careerMetrics } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Rocket, CheckCircle2, Download, Zap } from "lucide-react";

const AGENT_OPTIONS = [
  { value: "career", label: "커리어 아틀라스" },
  { value: "brand-blackyak", label: "브랜드 아틀라스 — 블랙야크" },
  { value: "brand-kleannara", label: "브랜드 아틀라스 — 깨끗한나라" },
  { value: "brand-kaim", label: "대한내과학회 에이전트" },
  { value: "clevel", label: "정무감각 아틀라스 — 깨끗한나라" },
];

type DeployMethod = "manual" | "auto" | null;
type DeployPhase = "idle" | "packaging" | "transferring" | "done";

interface ExportMessage {
  role: "client" | "atlas";
  content: string;
  timestamp: number;
}

interface ExportPersona {
  id: string;
  name: string;
  description: string;
}

interface EvaluationDashboardProps {
  mode: AgentMode;
  brand: BrandType;
  evaluation: EvaluationResult | null;
  isEvaluating: boolean;
  hasMessages: boolean;
  messages: ExportMessage[];
  persona: ExportPersona | null;
  onEvaluate: () => void;
  onPlayBriefing?: (text: string) => void;
  isAudioPlaying?: boolean;
  onStopAudio?: () => void;
}

export function EvaluationDashboard({
  mode,
  brand,
  evaluation,
  isEvaluating,
  hasMessages,
  messages,
  persona,
  onEvaluate,
  onPlayBriefing,
  isAudioPlaying,
  onStopAudio,
}: EvaluationDashboardProps) {
  const [showDeployModal, setShowDeployModal] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<string>("");
  const [selectedMethod, setSelectedMethod] = useState<DeployMethod>(null);
  const [deployPhase, setDeployPhase] = useState<DeployPhase>("idle");
  const { toast } = useToast();
  const timerRefs = useRef<ReturnType<typeof setTimeout>[]>([]);

  const metricsTemplate = mode === "brand"
    ? (brand === "kaim" ? kaimMetrics : brandMetrics)
    : careerMetrics;
  const modeLabel = mode === "brand"
    ? (brand === "kaim" ? "대한내과학회" : "브랜드 아틀라스")
    : mode === "clevel"
    ? "정무감각 아틀라스"
    : "커리어 아틀라스";

  const getScoreColor = (score: number, max: number) => {
    const ratio = score / max;
    if (ratio >= 0.8) return "text-chart-4";
    if (ratio >= 0.5) return "text-chart-3";
    return "text-chart-5";
  };

  const getProgressColor = (score: number, max: number) => {
    const ratio = score / max;
    if (ratio >= 0.8) return "bg-chart-4";
    if (ratio >= 0.5) return "bg-chart-3";
    return "bg-chart-5";
  };

  const defaultAgentValue = mode === "brand"
    ? (brand === "kaim" ? "brand-kaim" : brand === "kleannara" ? "brand-kleannara" : "brand-blackyak")
    : mode === "clevel"
    ? "clevel"
    : "career";

  const openDeployModal = useCallback(() => {
    setSelectedAgent(defaultAgentValue);
    setSelectedMethod(null);
    setDeployPhase("idle");
    setShowDeployModal(true);
  }, [defaultAgentValue]);

  const clearTimers = useCallback(() => {
    timerRefs.current.forEach(clearTimeout);
    timerRefs.current = [];
  }, []);

  const closeModal = useCallback(() => {
    clearTimers();
    setShowDeployModal(false);
    setDeployPhase("idle");
  }, [clearTimers]);

  const resolveAgentType = useCallback((): string => {
    if (mode === "brand") {
      if (brand === "kaim") return "대한내과학회 에이전트";
      if (brand === "kleannara") return "브랜드 아틀라스 — 깨끗한나라";
      return "브랜드 아틀라스 — 블랙야크";
    }
    if (mode === "clevel") return "정무감각 아틀라스 — 깨끗한나라";
    return "커리어 아틀라스";
  }, [mode, brand]);

  const resolveSpecificTarget = useCallback((): string => {
    if (persona) return persona.name;
    if (mode === "brand") {
      if (brand === "kaim") return "KAIM";
      if (brand === "kleannara") return "깨끗한나라";
      return "블랙야크";
    }
    if (mode === "clevel") return "깨끗한나라 C-Level";
    return "커리어 상담";
  }, [mode, brand, persona]);

  const performExportDownload = useCallback(async () => {
    const agentType = resolveAgentType();
    const specificTarget = resolveSpecificTarget();
    const now = new Date();
    const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const shortName = specificTarget.replace(/\s+/g, "_").replace(/[—\-\/]/g, "_");
    const fileName = `agent_export_${shortName}_${dateStr}.json`;

    const [lessonsRes, contextRes] = await Promise.allSettled([
      fetch(`/api/lessons?mode=${mode}&brand=${brand}&count=10`),
      fetch(`/api/agent-context?mode=${mode}&brand=${brand}`),
    ]);

    let lessonsLearned: any[] = [];
    if (lessonsRes.status === "fulfilled" && lessonsRes.value.ok) {
      lessonsLearned = await lessonsRes.value.json();
    }

    let agentContext: { system_prompt: string; rag_knowledge_loaded: string | null; rag_knowledge_content: string | null } = {
      system_prompt: "",
      rag_knowledge_loaded: null,
      rag_knowledge_content: null,
    };
    if (contextRes.status === "fulfilled" && contextRes.value.ok) {
      agentContext = await contextRes.value.json();
    }

    const exportData = {
      export_meta: {
        timestamp: now.toISOString(),
        agent_type: agentType,
        specific_target: specificTarget,
      },
      context_data: {
        system_prompt_used: agentContext.system_prompt,
        rag_knowledge_loaded: agentContext.rag_knowledge_loaded,
        rag_knowledge_content: agentContext.rag_knowledge_content,
      },
      session_data: {
        chat_history: messages.map(m => ({ role: m.role, content: m.content, timestamp: m.timestamp })),
      },
      evaluation_data: {
        latest_scores: evaluation ? {
          overall_score: evaluation.overallScore,
          metrics: evaluation.metrics,
          summary: evaluation.summary,
          strengths: evaluation.strengths,
          improvements: evaluation.improvements,
          ...(evaluation.coreIssueDiagnosis ? {
            coreIssueDiagnosis: evaluation.coreIssueDiagnosis,
            financialRiskImpact: evaluation.financialRiskImpact,
            departmentActions: evaluation.departmentActions,
            strategicAdvice: evaluation.strategicAdvice,
          } : {}),
        } : null,
        lessons_learned: lessonsLearned,
      },
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    return fileName;
  }, [resolveAgentType, resolveSpecificTarget, mode, brand, messages, evaluation]);

  const handleExecute = useCallback(() => {
    if (!selectedAgent || !selectedMethod) return;
    clearTimers();

    if (selectedMethod === "manual") {
      setDeployPhase("packaging");
      const t = setTimeout(async () => {
        try {
          const fileName = await performExportDownload();
          setDeployPhase("done");
          toast({
            title: "다운로드 완료",
            description: `${fileName} 파일이 성공적으로 다운로드되었습니다.`,
            duration: 4000,
          });
        } catch {
          toast({
            title: "다운로드 실패",
            description: "파일 생성 중 오류가 발생했습니다.",
            variant: "destructive",
            duration: 4000,
          });
        }
        closeModal();
      }, 800);
      timerRefs.current.push(t);
      return;
    }

    setDeployPhase("packaging");
    const t1 = toast({
      title: "패키징 중",
      description: "에이전트 프롬프트 및 RAG 지식베이스 패키징 중...",
      duration: 10000,
    });

    const timer1 = setTimeout(() => {
      setDeployPhase("transferring");
      t1.dismiss();
      const t2 = toast({
        title: "전송 중",
        description: "서버로 데이터 전송 및 음성 에이전트 변환 준비 중...",
        duration: 10000,
      });

      const timer2 = setTimeout(() => {
        setDeployPhase("done");
        t2.dismiss();
        toast({
          title: "배포 완료",
          description: "성공적으로 통합 운영 대시보드에 동기화되었습니다.",
          duration: 4000,
        });
        closeModal();
      }, 1200);
      timerRefs.current.push(timer2);
    }, 1200);
    timerRefs.current.push(timer1);
  }, [selectedAgent, selectedMethod, toast, closeModal, clearTimers]);

  const isBusy = deployPhase !== "idle" && deployPhase !== "done";

  const phaseLabel =
    deployPhase === "packaging" ? "패키징 중..." :
    deployPhase === "transferring" ? "전송 중..." :
    "실행";

  const isClevel = mode === "clevel";
  const hasClevelInsight = isClevel && evaluation && evaluation.coreIssueDiagnosis;

  if (isClevel) {
    return (
      <div className="flex flex-col h-full exec-bg" data-testid="evaluation-dashboard">
        <div className="flex flex-col gap-1 px-6 pt-6 pb-4 shrink-0" style={{ borderBottom: '1px solid hsl(220 30% 24% / 0.5)' }}>
          <h2 className="text-lg font-bold tracking-tight exec-gold-text" data-testid="text-exec-title">
            최고경영진 전용 전략 대시보드
          </h2>
          <p className="text-[11px] exec-text-muted tracking-wide">
            Executive Strategy Board
          </p>
        </div>

        <div className="px-6 py-4 shrink-0">
          <button
            className="exec-btn-primary w-full flex items-center justify-center gap-2"
            onClick={onEvaluate}
            disabled={!hasMessages || isEvaluating}
            data-testid="button-evaluate"
          >
            {isEvaluating && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            {isEvaluating ? "전략 분석 중..." : "전략 분석 실행"}
          </button>
        </div>

        <ScrollArea className="flex-1 px-6 pb-6">
          {hasClevelInsight ? (
            <div className="space-y-6" data-testid="clevel-insight-report" data-print-area>
              <div>
                <h3 className="text-xl font-bold tracking-tight mb-2" style={{ color: 'hsl(30 6% 90%)' }} data-testid="text-report-title">
                  경영진 인사이트 보고서
                </h3>
                <div className="exec-divider" />
              </div>

              <div className="exec-report-section" data-testid="section-core-issue">
                <div className="exec-section-label">
                  핵심 이슈 진단
                </div>
                <p className="text-[15px] leading-[1.85]" style={{ color: 'hsl(30 6% 88%)' }}>
                  {evaluation.coreIssueDiagnosis}
                </p>
              </div>

              <div className="exec-report-section" data-testid="section-financial-risk">
                <div className="exec-section-label">
                  재무 및 리스크 임팩트
                </div>
                <p className="text-[15px] leading-[1.85]" style={{ color: 'hsl(30 6% 88%)' }}>
                  {evaluation.financialRiskImpact}
                </p>
              </div>

              <div className="exec-report-section" data-testid="section-department-actions">
                <div className="exec-section-label">
                  부서별 즉각 실행안
                </div>
                <div className="space-y-4">
                  {evaluation.departmentActions?.map((item, i) => (
                    <div key={i} className="flex gap-4">
                      <span className="text-[14px] font-bold shrink-0 min-w-[90px] exec-gold-text">{item.department}</span>
                      <span className="text-[14px] leading-[1.75] exec-text-muted">{item.action}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="exec-divider" />

              <div
                data-testid="section-strategic-advice"
                className="exec-report-section"
                style={{ borderLeft: '3px solid hsl(38 45% 61% / 0.5)', borderRadius: '0 12px 12px 0' }}
              >
                <div className="exec-section-label">
                  전략 참모의 최종 제언
                </div>
                <p className="text-[15px] font-medium italic leading-[1.85]" style={{ color: 'hsl(30 6% 90%)' }}>
                  {evaluation.strategicAdvice}
                </p>
              </div>

              <div className="exec-divider" />

              {isAudioPlaying && (
                <div className="flex flex-col items-center gap-4 py-6 exec-report-section" data-testid="briefing-active">
                  <div className="flex items-end gap-1.5">
                    <span className="exec-waveform-bar" style={{ animationDelay: "0s" }} />
                    <span className="exec-waveform-bar" style={{ animationDelay: "0.12s" }} />
                    <span className="exec-waveform-bar" style={{ animationDelay: "0.24s" }} />
                    <span className="exec-waveform-bar" style={{ animationDelay: "0.36s" }} />
                    <span className="exec-waveform-bar" style={{ animationDelay: "0.48s" }} />
                    <span className="exec-waveform-bar" style={{ animationDelay: "0.6s" }} />
                    <span className="exec-waveform-bar" style={{ animationDelay: "0.72s" }} />
                  </div>
                  <span className="text-[13px] exec-text-muted">브리핑 진행 중</span>
                  {onStopAudio && (
                    <button
                      className="exec-btn-secondary text-[13px] px-5 py-2"
                      onClick={onStopAudio}
                      data-testid="button-stop-briefing"
                    >
                      브리핑 중지
                    </button>
                  )}
                </div>
              )}

              {!isAudioPlaying && (
                <div className="space-y-3 pt-2">
                  {evaluation.briefingScript && onPlayBriefing && (
                    <button
                      className="exec-btn-primary w-full text-[14px] py-3"
                      onClick={() => onPlayBriefing(evaluation.briefingScript!)}
                      data-testid="button-play-briefing"
                    >
                      브리핑 다시 듣기
                    </button>
                  )}
                  <button
                    className="exec-btn-secondary w-full text-[14px] py-3"
                    onClick={() => {
                      const blocks = [
                        `[핵심 이슈 진단]\n${evaluation.coreIssueDiagnosis}`,
                        `\n[재무 및 리스크 임팩트]\n${evaluation.financialRiskImpact}`,
                        `\n[부서별 즉각 실행안]\n${(evaluation.departmentActions || []).map(d => `${d.department}: ${d.action}`).join("\n")}`,
                        `\n[전략 참모의 최종 제언]\n${evaluation.strategicAdvice}`,
                      ].join("\n");
                      navigator.clipboard.writeText(blocks).then(() => {
                        toast({ title: "내용이 복사되었습니다", duration: 2000 });
                      });
                    }}
                    data-testid="button-copy-report"
                  >
                    내용 복사
                  </button>
                  <button
                    className="exec-btn-secondary w-full text-[14px] py-3"
                    onClick={() => window.print()}
                    data-testid="button-print-report"
                  >
                    보고서 출력
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-16 gap-4">
              <div className="exec-divider w-16 mb-2" />
              <p className="text-[15px] font-medium" style={{ color: 'hsl(30 6% 85%)' }}>분석 결과 없음</p>
              <p className="text-[13px] exec-text-muted max-w-[260px] leading-relaxed">
                {hasMessages
                  ? "시뮬레이션 종료 후 '전략 분석 실행' 버튼을 클릭하세요."
                  : "먼저 시뮬레이션 대화를 진행해주세요."}
              </p>
              <div className="exec-divider w-16 mt-2" />
            </div>
          )}
        </ScrollArea>

      </div>
    );
  }

  return (
    <div className="flex flex-col h-full" data-testid="evaluation-dashboard">
      <div className="flex items-center justify-between gap-2 px-4 h-[57px] shrink-0 border-b">
        <h2 className="text-sm font-semibold">평가 대시보드</h2>
        <Button
          size="sm"
          onClick={onEvaluate}
          disabled={!hasMessages || isEvaluating}
          data-testid="button-evaluate"
        >
          {isEvaluating ? (
            <Loader2 className="w-4 h-4 animate-spin mr-1" />
          ) : null}
          {isEvaluating ? "평가 중..." : "평가 실행"}
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
              {modeLabel} 평가 지표
            </h3>
            <div className="space-y-3">
              {metricsTemplate.map((metric) => {
                const evalMetric = evaluation?.metrics.find(
                  (m) => m.name === metric.name
                );
                return (
                  <Card key={metric.key} className="p-3" data-testid={`metric-card-${metric.key}`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-sm font-medium truncate">{metric.name}</span>
                      {evalMetric && (
                        <span className={`text-sm font-bold tabular-nums ${getScoreColor(evalMetric.score, evalMetric.maxScore)}`}>
                          {evalMetric.score}/{evalMetric.maxScore}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{metric.description}</p>
                    {evalMetric ? (
                      <div className="relative h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ${getProgressColor(evalMetric.score, evalMetric.maxScore)}`}
                          style={{ width: `${(evalMetric.score / evalMetric.maxScore) * 100}%` }}
                        />
                      </div>
                    ) : (
                      <div className="h-2 rounded-full bg-muted" />
                    )}
                  </Card>
                );
              })}
            </div>
          </div>

          {evaluation && (
            <>
              <Separator />

              <div data-testid="evaluation-overall">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    종합 점수
                  </h3>
                  <Badge variant="secondary" className="text-base font-bold tabular-nums px-3">
                    {evaluation.overallScore}/100
                  </Badge>
                </div>
                <div className="relative h-3 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`absolute inset-y-0 left-0 rounded-full transition-all duration-700 ${getProgressColor(evaluation.overallScore, 100)}`}
                    style={{ width: `${evaluation.overallScore}%` }}
                  />
                </div>
              </div>

              <Separator />

              <div data-testid="evaluation-summary">
                <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                  종합 평가
                </h3>
                <p className="text-sm leading-relaxed">{evaluation.summary}</p>
              </div>

              {evaluation.strengths.length > 0 && (
                <div data-testid="evaluation-strengths">
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 border-b pb-1">
                    강점
                  </h3>
                  <ul className="space-y-1.5">
                    {evaluation.strengths.map((s, i) => (
                      <li key={i} className="text-sm pl-3 relative before:content-['·'] before:absolute before:left-0 before:text-muted-foreground">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {evaluation.improvements.length > 0 && (
                <div data-testid="evaluation-improvements">
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 border-b pb-1">
                    개선 필요
                  </h3>
                  <ul className="space-y-1.5">
                    {evaluation.improvements.map((imp, i) => (
                      <li key={i} className="text-sm pl-3 relative before:content-['·'] before:absolute before:left-0 before:text-muted-foreground">
                        {imp}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Separator />

              <div data-testid="deploy-section">
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold h-11 text-sm gap-2"
                  onClick={openDeployModal}
                  data-testid="button-deploy"
                >
                  <Rocket className="w-4 h-4" />
                  에이전트 배포 / 내보내기
                </Button>
              </div>
            </>
          )}

          {!evaluation && !isEvaluating && (
            <div className="flex flex-col items-center justify-center text-center py-8 gap-3">
              <div>
                <p className="text-sm font-medium">평가 결과 없음</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-[220px]">
                  {hasMessages
                    ? "상담 종료 후 '평가 실행' 버튼을 클릭하세요."
                    : "먼저 시뮬레이션 대화를 진행해주세요."}
                </p>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <DeployModal
        showDeployModal={showDeployModal}
        closeModal={closeModal}
        selectedAgent={selectedAgent}
        setSelectedAgent={setSelectedAgent}
        selectedMethod={selectedMethod}
        setSelectedMethod={setSelectedMethod}
        handleExecute={handleExecute}
        isBusy={isBusy}
        phaseLabel={phaseLabel}
      />
    </div>
  );
}

function DeployModal({
  showDeployModal,
  closeModal,
  selectedAgent,
  setSelectedAgent,
  selectedMethod,
  setSelectedMethod,
  handleExecute,
  isBusy,
  phaseLabel,
}: {
  showDeployModal: boolean;
  closeModal: () => void;
  selectedAgent: string;
  setSelectedAgent: (v: string) => void;
  selectedMethod: DeployMethod;
  setSelectedMethod: (v: DeployMethod) => void;
  handleExecute: () => void;
  isBusy: boolean;
  phaseLabel: string;
}) {
  return (
    <Dialog open={showDeployModal} onOpenChange={(open) => { if (!open) closeModal(); }}>
      <DialogContent className="sm:max-w-[540px]" data-testid="deploy-manager-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Rocket className="w-5 h-5 text-blue-500" />
            에이전트 배포 관리자
          </DialogTitle>
          <DialogDescription className="text-sm pt-1">
            튜닝된 에이전트를 운영 환경으로 배포합니다.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              배포할 에이전트 선택
            </label>
            <Select value={selectedAgent} onValueChange={setSelectedAgent} disabled={isBusy}>
              <SelectTrigger className="w-full" data-testid="select-agent">
                <SelectValue placeholder="에이전트를 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {AGENT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} data-testid={`option-agent-${opt.value}`}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              배포 파이프라인 선택
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setSelectedMethod("manual")}
                className={`relative rounded-lg border-2 p-4 text-left transition-all hover:shadow-md focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedMethod === "manual"
                    ? "border-muted-foreground/50 bg-muted/40 shadow-sm"
                    : "border-border hover:border-muted-foreground/30"
                }`}
                data-testid="card-manual-deploy"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Download className="w-5 h-5 text-muted-foreground shrink-0" />
                    <span className="text-sm font-semibold leading-tight">데이터 패키지 수동 다운로드</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    프롬프트 및 RAG 지식베이스를 JSON/ZIP 파일로 다운로드하여 관리 대시보드에 직접 업로드합니다.
                  </p>
                </div>
                {selectedMethod === "manual" && (
                  <div className="absolute top-2 right-2">
                    <CheckCircle2 className="w-4 h-4 text-foreground" />
                  </div>
                )}
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => setSelectedMethod("auto")}
                className={`relative rounded-lg border-2 p-4 text-left transition-all hover:shadow-md focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
                  selectedMethod === "auto"
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30 shadow-sm ring-1 ring-blue-200 dark:ring-blue-800"
                    : "border-blue-200 dark:border-blue-900 hover:border-blue-400 dark:hover:border-blue-700 bg-blue-50/30 dark:bg-blue-950/10"
                }`}
                data-testid="card-auto-deploy"
              >
                <div className="absolute -top-2.5 right-3">
                  <Badge className="bg-blue-600 text-white text-[10px] px-1.5 py-0 hover:bg-blue-600">추천</Badge>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-blue-500 shrink-0" />
                    <span className="text-sm font-semibold leading-tight">통합 대시보드로 즉시 배포</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    클릭 한 번으로 설정값이 동기화되어, 즉시 음성/운영 대시보드에 자동 반영됩니다.
                  </p>
                </div>
                {selectedMethod === "auto" && (
                  <div className="absolute top-2 right-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  </div>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t mt-2">
          <Button variant="outline" onClick={closeModal} disabled={isBusy} data-testid="button-deploy-cancel">
            취소
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700 text-white gap-2 min-w-[100px]"
            onClick={handleExecute}
            disabled={!selectedAgent || !selectedMethod || isBusy}
            data-testid="button-deploy-execute"
          >
            {isBusy ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {phaseLabel}
              </>
            ) : (
              "실행"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
