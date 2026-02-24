import { useState, useCallback, useRef } from "react";
import { type AgentMode, type BrandType, type EvaluationResult, brandMetrics, kaimMetrics, careerMetrics } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Rocket, CheckCircle2 } from "lucide-react";

type DeployState = "idle" | "packaging" | "transferring" | "done";

interface EvaluationDashboardProps {
  mode: AgentMode;
  brand: BrandType;
  evaluation: EvaluationResult | null;
  isEvaluating: boolean;
  hasMessages: boolean;
  onEvaluate: () => void;
}

export function EvaluationDashboard({
  mode,
  brand,
  evaluation,
  isEvaluating,
  hasMessages,
  onEvaluate,
}: EvaluationDashboardProps) {
  const [deployState, setDeployState] = useState<DeployState>("idle");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const { toast } = useToast();
  const timerRefs = useRef<ReturnType<typeof setTimeout>[]>([]);

  const metricsTemplate = mode === "brand"
    ? (brand === "kaim" ? kaimMetrics : brandMetrics)
    : careerMetrics;
  const modeLabel = mode === "brand"
    ? (brand === "kaim" ? "대한내과학회" : "브랜드 아틀라스")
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

  const handleDeploy = useCallback(() => {
    timerRefs.current.forEach(clearTimeout);
    timerRefs.current = [];

    setDeployState("packaging");

    const t1 = toast({
      title: "⚙️ 패키징 중",
      description: "에이전트 프롬프트 및 RAG 지식베이스 패키징 중...",
      duration: 10000,
    });

    const timer1 = setTimeout(() => {
      setDeployState("transferring");
      t1.dismiss();
      const t2 = toast({
        title: "📡 전송 중",
        description: "서버로 데이터 전송 및 음성 에이전트 변환 준비 중...",
        duration: 10000,
      });

      const timer2 = setTimeout(() => {
        setDeployState("done");
        t2.dismiss();
        toast({
          title: "✅ 배포 완료",
          description: "성공적으로 운영 대시보드에 배포되었습니다.",
          duration: 4000,
        });
        setShowSuccessModal(true);

        const timer3 = setTimeout(() => {
          setDeployState("idle");
        }, 3000);
        timerRefs.current.push(timer3);
      }, 1200);
      timerRefs.current.push(timer2);
    }, 1200);
    timerRefs.current.push(timer1);
  }, [toast]);

  const isDeploying = deployState === "packaging" || deployState === "transferring";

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
                  onClick={handleDeploy}
                  disabled={isDeploying}
                  data-testid="button-deploy"
                >
                  {isDeploying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : deployState === "done" ? (
                    <CheckCircle2 className="w-4 h-4 text-green-300" />
                  ) : (
                    <Rocket className="w-4 h-4" />
                  )}
                  {deployState === "packaging"
                    ? "패키징 중..."
                    : deployState === "transferring"
                      ? "전송 중..."
                      : deployState === "done"
                        ? "배포 완료"
                        : "통합 관리 대시보드로 배포"}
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

      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="sm:max-w-md" data-testid="deploy-success-modal">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              배포 완료
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed pt-2">
              튜닝된 아틀라스 모델이 운영 관리 대시보드로 성공적으로 이관되었습니다.
              이제 음성 상담 및 대고객 서비스에 즉시 투입할 수 있습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              onClick={() => setShowSuccessModal(false)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
              data-testid="button-deploy-confirm"
            >
              확인
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
