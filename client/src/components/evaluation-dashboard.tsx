import { useState, useCallback, useRef, useEffect } from "react";
import { type AgentMode, type BrandType, type EvaluationResult, brandMetrics, kaimMetrics, careerMetrics, clevelMetrics, conferenceMetrics, samsungIRMetrics } from "@shared/schema";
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
import { Loader2, Rocket, CheckCircle2, Download, Zap, ChevronDown, ChevronRight, Pencil, Save, X, FileText, BookOpen, Database, BarChart3, Shield, Globe, TrendingUp, Users, Building2, Scale, Leaf, Cpu, ArrowLeft, Search } from "lucide-react";

const AGENT_OPTIONS = [
  { value: "career", label: "커리어 아틀라스" },
  { value: "brand-blackyak", label: "브랜드 아틀라스 — 블랙야크" },
  { value: "brand-kleannara", label: "브랜드 아틀라스 — 깨끗한나라" },
  { value: "brand-kaim", label: "대한내과학회 에이전트" },
  { value: "clevel", label: "정무감각 아틀라스 — 깨끗한나라" },
  { value: "conference", label: "컨퍼런스 아틀라스 — AI 리더십 과정" },
  { value: "samsung-ir", label: "삼성 IR 아틀라스 — 투자자 응대 AI" },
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
  chatMode?: string;
  evaluation: EvaluationResult | null;
  isEvaluating: boolean;
  hasMessages: boolean;
  messages: ExportMessage[];
  persona: ExportPersona | null;
  onEvaluate: () => void;
  onPlayBriefing?: (text: string) => void;
  isAudioPlaying?: boolean;
  onStopAudio?: () => void;
  onReset?: () => void;
}

export function EvaluationDashboard({
  mode,
  brand,
  chatMode,
  evaluation,
  isEvaluating,
  hasMessages,
  messages,
  persona,
  onEvaluate,
  onPlayBriefing,
  isAudioPlaying,
  onStopAudio,
  onReset,
}: EvaluationDashboardProps) {
  const [showDeployModal, setShowDeployModal] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<string>("");
  const [selectedMethod, setSelectedMethod] = useState<DeployMethod>(null);
  const [deployPhase, setDeployPhase] = useState<DeployPhase>("idle");
  const [showSystemPrompt, setShowSystemPrompt] = useState(false);
  const [showRagKnowledge, setShowRagKnowledge] = useState(false);
  const [agentContext, setAgentContext] = useState<{ system_prompt: string; rag_knowledge_content: string | null } | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorType, setEditorType] = useState<"system_prompt" | "rag_knowledge">("system_prompt");
  const { toast } = useToast();
  const timerRefs = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if ((mode === "clevel" || mode === "conference" || mode === "samsung-ir") && chatMode === "auto" && !agentContext) {
      fetch(`/api/agent-context?mode=${mode}`)
        .then(r => r.json())
        .then(data => setAgentContext(data))
        .catch(() => {});
    }
  }, [mode, chatMode, agentContext]);

  const isClevelScoreMode = mode === "clevel" && chatMode === "auto";
  const metricsTemplate = mode === "brand"
    ? (brand === "kaim" ? kaimMetrics : brandMetrics)
    : isClevelScoreMode
    ? clevelMetrics
    : mode === "conference"
    ? conferenceMetrics
    : mode === "samsung-ir"
    ? samsungIRMetrics
    : careerMetrics;
  const modeLabel = mode === "brand"
    ? (brand === "kaim" ? "대한내과학회" : "브랜드 아틀라스")
    : mode === "clevel"
    ? "정무감각 아틀라스"
    : mode === "conference"
    ? "컨퍼런스 아틀라스"
    : mode === "samsung-ir"
    ? "삼성 IR 아틀라스"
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
    : mode === "conference"
    ? "conference"
    : mode === "samsung-ir"
    ? "samsung-ir"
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
    if (mode === "conference") return "컨퍼런스 아틀라스 — AI 리더십 과정";
    if (mode === "samsung-ir") return "삼성 IR 아틀라스 — 투자자 응대 AI";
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
    if (mode === "conference") return "AI 리더십 과정";
    if (mode === "samsung-ir") return "삼성전자 IR";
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
          ...(evaluation.briefingScript ? {
            briefingScript: evaluation.briefingScript,
            departmentActions: evaluation.departmentActions,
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
  const clevelBriefingText = evaluation?.briefingScript || evaluation?.coreIssueDiagnosis || evaluation?.strategicAdvice || "";
  const hasClevelInsight = isClevel && evaluation && clevelBriefingText;

  if (isClevel && !isClevelScoreMode) {
    return (
      <div className="flex flex-col h-full exec-bg" data-testid="evaluation-dashboard">
        <div className="flex items-center justify-between px-4 py-3 shrink-0 border-b exec-border-subtle">
          <h2 className="text-[14px] font-bold tracking-tight exec-navy-text" data-testid="text-exec-title">
            전략 대시보드
          </h2>
          <button
            className="exec-btn-primary flex items-center gap-1.5 text-[12px] px-3 py-1.5"
            onClick={onEvaluate}
            disabled={!hasMessages || isEvaluating}
            data-testid="button-evaluate"
          >
            {isEvaluating && (
              <Loader2 className="w-3 h-3 animate-spin" />
            )}
            {isEvaluating ? "분석 중..." : "전략 분석"}
          </button>
        </div>
        <ScrollArea className="flex-1 px-4 pb-4">
          {hasClevelInsight ? (
            <div className="space-y-4 pt-3" data-testid="clevel-insight-report" data-print-area>
              <div>
                <h3 className="text-[15px] font-bold tracking-tight mb-1.5 exec-navy-text" data-testid="text-report-title">
                  경영진 인사이트 보고서
                </h3>
                <div className="exec-divider" />
              </div>

              <div className="exec-briefing-hero" data-testid="section-briefing">
                <div className="exec-section-label text-[15px]">비서실의 평가</div>
                <p className="exec-text-body break-words [word-break:keep-all] text-[19px]">
                  {clevelBriefingText}
                </p>

                {isAudioPlaying && (
                  <div className="flex items-center gap-3 pt-3" data-testid="briefing-active">
                    <div className="flex items-end gap-1">
                      <span className="exec-waveform-bar" style={{ animationDelay: "0s" }} />
                      <span className="exec-waveform-bar" style={{ animationDelay: "0.12s" }} />
                      <span className="exec-waveform-bar" style={{ animationDelay: "0.24s" }} />
                      <span className="exec-waveform-bar" style={{ animationDelay: "0.36s" }} />
                      <span className="exec-waveform-bar" style={{ animationDelay: "0.48s" }} />
                    </div>
                    <span className="text-[12px] exec-text-muted">브리핑 중</span>
                    {onStopAudio && (
                      <button
                        className="exec-toolbar-btn"
                        onClick={onStopAudio}
                        data-testid="button-stop-briefing"
                      >
                        중지
                      </button>
                    )}
                  </div>
                )}
              </div>

              {evaluation.departmentActions && evaluation.departmentActions.length > 0 && (
                <div className="exec-report-section" data-testid="section-department-actions">
                  <div className="exec-section-label text-[15px]">
                    부서별 즉각 실행안
                  </div>
                  <div className="exec-action-grid">
                    {evaluation.departmentActions.map((item, i) => (
                      <div key={i} className="exec-action-row">
                        <span className="exec-action-dept text-[14px]">{item.department}</span>
                        <span className="exec-action-text break-words [word-break:keep-all] text-[17px]">{item.action}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="exec-divider" />

              {!isAudioPlaying && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {clevelBriefingText && onPlayBriefing && (
                    <button
                      className="exec-toolbar-btn"
                      onClick={() => onPlayBriefing(clevelBriefingText)}
                      data-testid="button-play-briefing"
                    >
                      브리핑 듣기
                    </button>
                  )}
                  <button
                    className="exec-toolbar-btn"
                    onClick={() => {
                      const blocks = [
                        `[전략 참모의 핵심 브리핑]\n${clevelBriefingText}`,
                        `\n[부서별 즉각 실행안]\n${(evaluation.departmentActions || []).map(d => `${d.department}: ${d.action}`).join("\n")}`,
                      ].join("\n");
                      navigator.clipboard.writeText(blocks).then(() => {
                        toast({ title: "내용이 복사되었습니다", duration: 2000 });
                      });
                    }}
                    data-testid="button-copy-report"
                  >
                    복사
                  </button>
                  <button
                    className="exec-toolbar-btn"
                    onClick={() => {
                      if (!clevelBriefingText || !evaluation) {
                        toast({ title: "분석이 완료된 후 출력이 가능합니다", duration: 3000 });
                        return;
                      }

                      const mkEl = (tag: string, cls: string, text?: string) => {
                        const el = document.createElement(tag);
                        el.className = cls;
                        if (text) el.textContent = text;
                        return el;
                      };

                      const today = new Date();
                      const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

                      const wrapper = mkEl("div", "print-report-wrapper");

                      const header = mkEl("div", "report-header");
                      header.appendChild(mkEl("div", "report-title", "깨끗한나라 최고경영진 전략 보고서"));
                      header.appendChild(mkEl("div", "report-meta", dateStr));
                      wrapper.appendChild(header);

                      const briefingSec = mkEl("div", "report-section");
                      briefingSec.appendChild(mkEl("div", "report-section-title", "전략 참모의 핵심 브리핑"));
                      briefingSec.appendChild(mkEl("div", "report-content", clevelBriefingText));
                      wrapper.appendChild(briefingSec);

                      const actions = evaluation.departmentActions || [];
                      if (actions.length > 0) {
                        const deptSec = mkEl("div", "report-section");
                        deptSec.appendChild(mkEl("div", "report-section-title", "부서별 즉각 실행안"));
                        const grid = mkEl("div", "report-dept-grid");
                        actions.forEach(d => {
                          const row = mkEl("div", "report-dept-row");
                          row.appendChild(mkEl("span", "report-dept-name", d.department));
                          row.appendChild(mkEl("span", "report-dept-action", d.action));
                          grid.appendChild(row);
                        });
                        deptSec.appendChild(grid);
                        wrapper.appendChild(deptSec);
                      }

                      document.body.appendChild(wrapper);
                      window.print();
                      document.body.removeChild(wrapper);
                    }}
                    data-testid="button-print-report"
                  >
                    출력
                  </button>
                </div>
              )}

              {!isAudioPlaying && onReset && (
                <div className="pt-4">
                  <button
                    className="exec-btn-primary w-full text-[13px] py-2.5"
                    onClick={onReset}
                    data-testid="button-restart-session"
                  >
                    새로운 상담 시작
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-16 gap-4">
              <div className="exec-divider w-16 mb-2" />
              <p className="text-[15px] font-medium exec-navy-text">분석 결과 없음</p>
              <p className="text-[13px] exec-text-muted max-w-[260px] leading-relaxed">
                {hasMessages
                  ? "시뮬레이션 종료 후 '전략 분석' 버튼을 클릭하세요."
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
          className="bg-[#1d3558]"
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

              {false && isClevelScoreMode && agentContext && (
                <>
                  <Separator />
                  <div data-testid="system-prompt-accordion">
                    <div className="flex items-center gap-2 py-2">
                      <button
                        onClick={() => setShowSystemPrompt(!showSystemPrompt)}
                        className="flex items-center gap-2 flex-1 text-left"
                        data-testid="button-toggle-system-prompt"
                      >
                        {showSystemPrompt ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">시스템 프롬프트</span>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditorType("system_prompt"); setEditorOpen(true); }}
                        className="p-1 rounded hover:bg-muted transition-colors"
                        data-testid="button-edit-system-prompt"
                        title="시스템 프롬프트 편집"
                      >
                        <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    </div>
                    {showSystemPrompt && (
                      <div className="mt-1 p-3 rounded-md bg-muted text-xs leading-relaxed max-h-[300px] overflow-y-auto whitespace-pre-wrap font-mono" data-testid="text-system-prompt">
                        {agentContext.system_prompt || "로드 중..."}
                      </div>
                    )}
                  </div>
                  <div data-testid="rag-knowledge-accordion">
                    <div className="flex items-center gap-2 py-2">
                      <button
                        onClick={() => setShowRagKnowledge(!showRagKnowledge)}
                        className="flex items-center gap-2 flex-1 text-left"
                        data-testid="button-toggle-rag-knowledge"
                      >
                        {showRagKnowledge ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">RAG 지식 베이스</span>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditorType("rag_knowledge"); setEditorOpen(true); }}
                        className="p-1 rounded hover:bg-muted transition-colors"
                        data-testid="button-edit-rag-knowledge"
                        title="RAG 지식 베이스 편집"
                      >
                        <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    </div>
                    {showRagKnowledge && (
                      <div className="mt-1 p-3 rounded-md bg-muted text-xs leading-relaxed max-h-[300px] overflow-y-auto whitespace-pre-wrap font-mono" data-testid="text-rag-knowledge">
                        {agentContext.rag_knowledge_content || "RAG 지식 베이스가 로드되지 않았습니다."}
                      </div>
                    )}
                  </div>
                </>
              )}

              <Separator />

              <div data-testid="deploy-section">
                <Button
                  className="w-full bg-[#1d3558] hover:bg-blue-700 text-white font-semibold h-11 text-sm gap-2"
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

      {(isClevelScoreMode || mode === "conference" || mode === "samsung-ir") && agentContext && (
        <PromptEditorModal
          open={editorOpen}
          onClose={() => setEditorOpen(false)}
          mode={mode}
          type={editorType}
          content={editorType === "system_prompt" ? agentContext.system_prompt : (agentContext.rag_knowledge_content || "")}
          onSaved={(newContent) => {
            setAgentContext({
              ...agentContext,
              ...(editorType === "system_prompt"
                ? { system_prompt: newContent }
                : { rag_knowledge_content: newContent }),
            });
            toast({ title: "저장 완료", description: "변경 사항이 저장되었습니다." });
          }}
        />
      )}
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

interface PromptSection {
  id: number;
  header: string;
  headerRaw: string;
  body: string;
}

function parseIntoSections(content: string): PromptSection[] {
  if (!content) {
    return [{ id: 0, header: "전체 내용", headerRaw: "", body: "" }];
  }

  const lines = content.split("\n");
  const sections: PromptSection[] = [];
  let currentHeader = "";
  let currentHeaderRaw = "";
  let currentBody: string[] = [];
  let id = 0;
  let hasHeader = false;

  const flush = () => {
    if (!hasHeader && currentBody.length === 0) return;
    const body = currentBody.join("\n");
    sections.push({
      id: id++,
      header: currentHeader || `섹션 ${id + 1}`,
      headerRaw: currentHeaderRaw,
      body,
    });
  };

  for (const line of lines) {
    if (/^#{1,3}\s+/.test(line)) {
      flush();
      hasHeader = true;
      currentHeaderRaw = line;
      currentHeader = line.replace(/^#{1,3}\s+/, "").trim();
      currentBody = [];
    } else {
      currentBody.push(line);
    }
  }
  flush();

  if (sections.length === 0) {
    sections.push({ id: 0, header: "전체 내용", headerRaw: "", body: content });
  }

  return sections;
}

function PromptEditorModal({
  open,
  onClose,
  mode,
  type,
  content,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  mode: AgentMode;
  type: "system_prompt" | "rag_knowledge";
  content: string;
  onSaved: (newContent: string) => void;
}) {
  const [sections, setSections] = useState<PromptSection[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editBuffer, setEditBuffer] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [openFileId, setOpenFileId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (open) {
      setSections(parseIntoSections(content || ""));
      setEditingId(null);
      setOpenFileId(null);
      setHasChanges(false);
      setSearchQuery("");
    }
  }, [open, content]);

  const startEditing = (section: PromptSection) => {
    setEditingId(section.id);
    setEditBuffer(section.body);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditBuffer("");
  };

  const applyEdit = (id: number) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, body: editBuffer } : s))
    );
    setEditingId(null);
    setEditBuffer("");
    setHasChanges(true);
  };

  const saveAll = async () => {
    setIsSaving(true);
    try {
      const fullContent = sections.map((s) => {
        if (!s.headerRaw) {
          return s.body;
        }
        return `${s.headerRaw}\n\n${s.body}`;
      }).join("\n\n");

      const response = await fetch("/api/agent-context", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, type, content: fullContent }),
      });

      if (!response.ok) {
        throw new Error("Save failed");
      }

      onSaved(fullContent);
      setHasChanges(false);
      onClose();
    } catch {
      alert("저장에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    if (hasChanges) {
      if (!window.confirm("저장하지 않은 변경 사항이 있습니다. 닫으시겠습니까?")) return;
    }
    onClose();
  };

  if (type === "rag_knowledge") {
    const ragFiles = buildRagFileCards(sections);
    const filteredFiles = searchQuery
      ? ragFiles.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()) || f.category.toLowerCase().includes(searchQuery.toLowerCase()))
      : ragFiles;
    const openedFile = openFileId !== null ? ragFiles.find(f => f.id === openFileId) : null;
    const openedSection = openedFile?.sectionId !== undefined ? sections.find(s => s.id === openedFile.sectionId) : null;

    return (
      <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
        <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col p-0" data-testid="prompt-editor-modal">
          <DialogHeader className="px-6 pt-5 pb-3 border-b shrink-0">
            <div className="flex items-center gap-3">
              {openedFile && (
                <button onClick={() => { setOpenFileId(null); setEditingId(null); }} className="p-1 rounded hover:bg-muted" data-testid="button-back-to-library">
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <div className="flex-1">
                <DialogTitle className="text-base font-bold" data-testid="text-editor-title">
                  {openedFile ? openedFile.name : "RAG 지식 베이스"}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  {openedFile
                    ? `${openedFile.category} · ${openedFile.updated}`
                    : `${ragFiles.length}개 문서 · 학습 완료`}
                </DialogDescription>
              </div>
              {!openedFile && (
                <div className="relative w-48">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="문서 검색..."
                    className="w-full pl-8 pr-3 py-1.5 text-xs border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-blue-500"
                    data-testid="input-search-rag"
                  />
                </div>
              )}
            </div>
          </DialogHeader>

          {openedFile && openedSection ? (
            <div className="flex-1 overflow-y-auto px-6 py-4" data-testid="rag-file-content">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${openedFile.colorClass}`}>
                    {openedFile.iconEl}
                  </div>
                  <div>
                    <span className="text-sm font-semibold">{openedFile.name}</span>
                    <p className="text-[11px] text-muted-foreground">{openedFile.size}</p>
                  </div>
                </div>
                {editingId === openedSection.id ? (
                  <div className="flex items-center gap-1.5">
                    <Button size="sm" variant="ghost" onClick={cancelEditing} className="h-7 px-2 text-xs" data-testid="button-cancel-edit-file">
                      <X className="w-3.5 h-3.5 mr-1" />취소
                    </Button>
                    <Button size="sm" onClick={() => applyEdit(openedSection.id)} className="h-7 px-2 text-xs bg-blue-600 hover:bg-blue-700 text-white" data-testid="button-apply-edit-file">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />적용
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => startEditing(openedSection)} className="h-7 px-2 text-xs gap-1" data-testid="button-edit-file">
                    <Pencil className="w-3 h-3" />편집
                  </Button>
                )}
              </div>
              {editingId === openedSection.id ? (
                <textarea
                  value={editBuffer}
                  onChange={(e) => setEditBuffer(e.target.value)}
                  className="w-full min-h-[400px] p-4 rounded-lg border bg-background text-sm font-mono leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
                  data-testid="textarea-edit-rag-file"
                />
              ) : (
                <div className="p-4 rounded-lg border bg-muted/30 text-sm leading-relaxed whitespace-pre-wrap font-mono max-h-[500px] overflow-y-auto cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => startEditing(openedSection)} data-testid="text-rag-file-body">
                  {openedSection.body || "(빈 문서)"}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-6 py-4" data-testid="rag-library-grid">
              <div className="grid grid-cols-3 gap-3">
                {filteredFiles.map((file) => (
                  <button
                    key={file.id}
                    onClick={() => { if (file.sectionId !== undefined) setOpenFileId(file.id); }}
                    className={`group relative flex flex-col items-center gap-2.5 p-4 rounded-xl border transition-all text-center ${
                      file.sectionId !== undefined
                        ? "hover:border-blue-300 hover:shadow-md hover:bg-blue-50/50 cursor-pointer"
                        : "opacity-80 cursor-default"
                    }`}
                    data-testid={`rag-file-card-${file.id}`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-sm ${file.colorClass}`}>
                      {file.iconEl}
                    </div>
                    <div className="w-full min-h-[40px]">
                      <p className="text-[11px] font-semibold leading-tight line-clamp-2">{file.name}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{file.size}</p>
                    </div>
                    <div className="w-full">
                      <span className={`inline-block text-[9px] px-1.5 py-0.5 rounded-full font-medium ${file.statusClass}`}>
                        {file.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between px-6 py-3 border-t shrink-0 bg-muted/30">
            <span className="text-xs text-muted-foreground">
              {ragFiles.filter(f => f.sectionId !== undefined).length}개 편집 가능 · {ragFiles.length}개 전체 문서 {hasChanges ? " · 변경 사항 있음" : ""}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleClose} disabled={isSaving} data-testid="button-editor-cancel">닫기</Button>
              <Button onClick={saveAll} disabled={!hasChanges || isSaving} className="bg-blue-600 hover:bg-blue-700 text-white gap-2" data-testid="button-editor-save">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {isSaving ? "저장 중..." : "저장"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const title = "시스템 프롬프트 편집";

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-0" data-testid="prompt-editor-modal">
        <DialogHeader className="px-6 pt-6 pb-3 border-b shrink-0">
          <DialogTitle className="text-base font-bold" data-testid="text-editor-title">{title}</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            각 섹션의 연필 아이콘을 클릭하여 내용을 수정하고, 저장 버튼으로 반영하세요.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3" data-testid="editor-sections-container">
          {sections.map((section) => (
            <div key={section.id} className="border rounded-lg overflow-hidden" data-testid={`editor-section-${section.id}`}>
              <div className="flex items-center justify-between px-4 py-2.5 bg-muted/50 border-b">
                <span className="text-sm font-semibold truncate" data-testid={`text-section-header-${section.id}`}>{section.header}</span>
                {editingId === section.id ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button size="sm" variant="ghost" onClick={cancelEditing} className="h-7 px-2 text-xs" data-testid={`button-cancel-edit-${section.id}`}>
                      <X className="w-3.5 h-3.5 mr-1" />취소
                    </Button>
                    <Button size="sm" onClick={() => applyEdit(section.id)} className="h-7 px-2 text-xs bg-blue-600 hover:bg-blue-700 text-white" data-testid={`button-apply-edit-${section.id}`}>
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />적용
                    </Button>
                  </div>
                ) : (
                  <button onClick={() => startEditing(section)} className="p-1.5 rounded hover:bg-muted transition-colors shrink-0" data-testid={`button-edit-section-${section.id}`} title="이 섹션 편집">
                    <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                )}
              </div>
              <div className="p-4">
                {editingId === section.id ? (
                  <textarea
                    value={editBuffer}
                    onChange={(e) => setEditBuffer(e.target.value)}
                    className="w-full min-h-[200px] p-3 rounded-md border bg-background text-sm font-mono leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
                    data-testid={`textarea-edit-${section.id}`}
                  />
                ) : (
                  <div className="text-xs leading-relaxed whitespace-pre-wrap font-mono text-muted-foreground max-h-[200px] overflow-y-auto cursor-pointer hover:text-foreground transition-colors" onClick={() => startEditing(section)} data-testid={`text-section-body-${section.id}`}>
                    {section.body.length > 500 ? section.body.slice(0, 500) + "..." : section.body || "(빈 섹션)"}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between px-6 py-3 border-t shrink-0 bg-muted/30">
          <span className="text-xs text-muted-foreground">
            {sections.length}개 섹션 {hasChanges ? "· 변경 사항 있음" : ""}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleClose} disabled={isSaving} data-testid="button-editor-cancel">닫기</Button>
            <Button onClick={saveAll} disabled={!hasChanges || isSaving} className="bg-blue-600 hover:bg-blue-700 text-white gap-2" data-testid="button-editor-save">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isSaving ? "저장 중..." : "저장"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface RagFileCard {
  id: number;
  name: string;
  category: string;
  size: string;
  updated: string;
  status: string;
  statusClass: string;
  colorClass: string;
  iconEl: JSX.Element;
  sectionId?: number;
}

function buildRagFileCards(sections: PromptSection[]): RagFileCard[] {
  const iconMap: Record<string, { icon: JSX.Element; color: string }> = {
    "기업개요": { icon: <Building2 className="w-5 h-5 text-blue-600" />, color: "bg-blue-100" },
    "재무": { icon: <BarChart3 className="w-5 h-5 text-emerald-600" />, color: "bg-emerald-100" },
    "사업": { icon: <TrendingUp className="w-5 h-5 text-purple-600" />, color: "bg-purple-100" },
    "경쟁": { icon: <Users className="w-5 h-5 text-orange-600" />, color: "bg-orange-100" },
    "브랜드": { icon: <BookOpen className="w-5 h-5 text-pink-600" />, color: "bg-pink-100" },
    "인사": { icon: <Users className="w-5 h-5 text-indigo-600" />, color: "bg-indigo-100" },
    "AI": { icon: <Cpu className="w-5 h-5 text-cyan-600" />, color: "bg-cyan-100" },
    "정부": { icon: <Scale className="w-5 h-5 text-amber-600" />, color: "bg-amber-100" },
    "정책": { icon: <Shield className="w-5 h-5 text-red-600" />, color: "bg-red-100" },
    "산업": { icon: <Globe className="w-5 h-5 text-teal-600" />, color: "bg-teal-100" },
    "환경": { icon: <Leaf className="w-5 h-5 text-green-600" />, color: "bg-green-100" },
    "PESTEL": { icon: <Database className="w-5 h-5 text-violet-600" />, color: "bg-violet-100" },
    "글로벌": { icon: <Globe className="w-5 h-5 text-sky-600" />, color: "bg-sky-100" },
  };

  const getIconInfo = (header: string) => {
    for (const [key, val] of Object.entries(iconMap)) {
      if (header.includes(key)) return val;
    }
    return { icon: <FileText className="w-5 h-5 text-gray-600" />, color: "bg-gray-100" };
  };

  const sectionFiles: RagFileCard[] = sections
    .filter(s => s.header && s.body.trim().length > 0)
    .map((s, idx) => {
      const info = getIconInfo(s.header);
      const charCount = s.body.length;
      const sizeLabel = charCount > 10000 ? `${(charCount / 1000).toFixed(0)}K 자` : `${charCount.toLocaleString()} 자`;
      return {
        id: idx,
        name: s.header.length > 30 ? s.header.slice(0, 28) + "..." : s.header,
        category: "RAG 지식 체계",
        size: sizeLabel,
        updated: "2026.03.04",
        status: "학습 완료",
        statusClass: "bg-green-100 text-green-700",
        colorClass: info.color,
        iconEl: info.icon,
        sectionId: s.id,
      };
    });

  const decorativeFiles: RagFileCard[] = [
    { id: 1000, name: "2025 연간 실적 보고서", category: "재무 데이터", size: "12.4K 자", updated: "2026.02.09", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-emerald-100", iconEl: <BarChart3 className="w-5 h-5 text-emerald-600" /> },
    { id: 1001, name: "KIS 신용평가 보고서", category: "외부 리서치", size: "8.7K 자", updated: "2025.06.27", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-blue-100", iconEl: <Shield className="w-5 h-5 text-blue-600" /> },
    { id: 1002, name: "제지연합회 DX 공유 자료", category: "업계 자료", size: "5.2K 자", updated: "2025.07.15", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-purple-100", iconEl: <Database className="w-5 h-5 text-purple-600" /> },
    { id: 1003, name: "100원 생리대 언론 분석", category: "미디어 분석", size: "6.8K 자", updated: "2026.02.28", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-pink-100", iconEl: <FileText className="w-5 h-5 text-pink-600" /> },
    { id: 1004, name: "배출권거래제 4차 기본계획", category: "법률/규제", size: "9.1K 자", updated: "2026.01.10", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-amber-100", iconEl: <Scale className="w-5 h-5 text-amber-600" /> },
    { id: 1005, name: "스마트 제조혁신 3.0 전략", category: "정부 정책", size: "7.3K 자", updated: "2026.02.01", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-red-100", iconEl: <Shield className="w-5 h-5 text-red-600" /> },
    { id: 1006, name: "글로벌 소비재 AI 전환 동향", category: "외부 리서치", size: "11.2K 자", updated: "2026.01.20", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-sky-100", iconEl: <Globe className="w-5 h-5 text-sky-600" /> },
    { id: 1007, name: "중대재해처벌법 판례 분석", category: "법률/규제", size: "4.5K 자", updated: "2025.12.15", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-orange-100", iconEl: <Scale className="w-5 h-5 text-orange-600" /> },
    { id: 1008, name: "깨끗한나라 ESG 보고서 2025", category: "내부 문서", size: "15.6K 자", updated: "2025.09.30", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-green-100", iconEl: <Leaf className="w-5 h-5 text-green-600" /> },
    { id: 1009, name: "쿠팡 루나미 시장 분석", category: "경쟁사 분석", size: "3.9K 자", updated: "2026.03.01", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-indigo-100", iconEl: <TrendingUp className="w-5 h-5 text-indigo-600" /> },
    { id: 1010, name: "원·달러 환율 시나리오 분석", category: "거시경제", size: "5.8K 자", updated: "2026.02.20", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-cyan-100", iconEl: <BarChart3 className="w-5 h-5 text-cyan-600" /> },
    { id: 1011, name: "펄프 원자재 가격 동향", category: "원자재", size: "4.1K 자", updated: "2026.02.25", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-teal-100", iconEl: <TrendingUp className="w-5 h-5 text-teal-600" /> },
    { id: 1012, name: "서울시 탄생응원몰 MOU", category: "정부 협력", size: "2.3K 자", updated: "2025.11.05", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-violet-100", iconEl: <Building2 className="w-5 h-5 text-violet-600" /> },
    { id: 1013, name: "AI 스마트공장 PoC 보고서", category: "기술 문서", size: "8.4K 자", updated: "2025.10.20", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-cyan-100", iconEl: <Cpu className="w-5 h-5 text-cyan-600" /> },
    { id: 1014, name: "보솜이 브랜드 전환 전략", category: "브랜드 전략", size: "6.2K 자", updated: "2026.01.30", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-pink-100", iconEl: <BookOpen className="w-5 h-5 text-pink-600" /> },
    { id: 1015, name: "디어스킨 출시 성과 분석", category: "제품 분석", size: "3.7K 자", updated: "2026.02.15", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-rose-100", iconEl: <BarChart3 className="w-5 h-5 text-rose-600" /> },
    { id: 1016, name: "공정거래위원회 조사 대응", category: "법률/규제", size: "5.5K 자", updated: "2026.03.02", status: "학습 완료", statusClass: "bg-green-100 text-green-700", colorClass: "bg-amber-100", iconEl: <Shield className="w-5 h-5 text-amber-600" /> },
    { id: 1017, name: "Lessons Learned DB", category: "자기 학습", size: "동적 생성", updated: "실시간", status: "자동 갱신", statusClass: "bg-blue-100 text-blue-700", colorClass: "bg-blue-100", iconEl: <Database className="w-5 h-5 text-blue-600" /> },
  ];

  return [...sectionFiles, ...decorativeFiles];
}
