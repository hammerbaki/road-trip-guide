import { type AgentMode, type EvaluationResult, brandMetrics, careerMetrics } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ClipboardCheck,
  TrendingUp,
  Target,
} from "lucide-react";

interface EvaluationDashboardProps {
  mode: AgentMode;
  evaluation: EvaluationResult | null;
  isEvaluating: boolean;
  hasMessages: boolean;
  onEvaluate: () => void;
}

export function EvaluationDashboard({
  mode,
  evaluation,
  isEvaluating,
  hasMessages,
  onEvaluate,
}: EvaluationDashboardProps) {
  const metricsTemplate = mode === "brand" ? brandMetrics : careerMetrics;
  const modeLabel = mode === "brand" ? "브랜드 아틀라스" : "커리어 아틀라스";
  const modeColor = mode === "brand" ? "text-chart-1" : "text-chart-4";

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

  return (
    <div className="flex flex-col h-full" data-testid="evaluation-dashboard">
      <div className="flex items-center justify-between gap-2 p-4 border-b">
        <div className="flex items-center gap-2">
          <BarChart3 className={`w-5 h-5 ${modeColor}`} />
          <h2 className="text-sm font-semibold">평가 대시보드</h2>
        </div>
        <Button
          size="sm"
          onClick={onEvaluate}
          disabled={!hasMessages || isEvaluating}
          data-testid="button-evaluate"
        >
          {isEvaluating ? (
            <Loader2 className="w-4 h-4 animate-spin mr-1" />
          ) : (
            <ClipboardCheck className="w-4 h-4 mr-1" />
          )}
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
                      <div className="flex items-center gap-2 min-w-0">
                        <Target className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <span className="text-sm font-medium truncate">{metric.name}</span>
                      </div>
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
                  <div className="flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-chart-4" />
                    <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      강점
                    </h3>
                  </div>
                  <ul className="space-y-1.5">
                    {evaluation.strengths.map((s, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <TrendingUp className="w-3 h-3 text-chart-4 mt-1 shrink-0" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {evaluation.improvements.length > 0 && (
                <div data-testid="evaluation-improvements">
                  <div className="flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-chart-3" />
                    <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      개선 필요
                    </h3>
                  </div>
                  <ul className="space-y-1.5">
                    {evaluation.improvements.map((imp, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <AlertTriangle className="w-3 h-3 text-chart-3 mt-1 shrink-0" />
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {!evaluation && !isEvaluating && (
            <div className="flex flex-col items-center justify-center text-center py-8 gap-3">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-muted-foreground" />
              </div>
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
    </div>
  );
}
