import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { type Session } from "@shared/schema";
import { Loader2, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSession: (session: Session) => void;
  activeSessionId: number | null;
  currentMode?: string;
}

function formatDate(dateStr: string | Date) {
  const d = new Date(dateStr);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hours = d.getHours().toString().padStart(2, "0");
  const minutes = d.getMinutes().toString().padStart(2, "0");
  return `${month}/${day} ${hours}:${minutes}`;
}

function getModeLabel(mode: string, brand: string | null) {
  if (mode === "career") return "커리어";
  if (mode === "clevel") return "정무감각";
  if (brand === "kaim") return "대한내과학회";
  if (brand === "kleannara") return "깨끗한나라";
  return "블랙야크";
}

function getChatModeLabel(chatMode: string) {
  return chatMode === "manual" ? "직접" : "자동";
}

export function HistorySidebar({ isOpen, onClose, onSelectSession, activeSessionId, currentMode }: HistorySidebarProps) {
  const { data: allSessions = [], isLoading } = useQuery<Session[]>({
    queryKey: ["/api/sessions"],
    enabled: isOpen,
    refetchInterval: isOpen ? 10000 : false,
  });

  const sessions = currentMode
    ? allSessions.filter((s) => s.mode === currentMode)
    : allSessions;

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/sessions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
    },
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 sm:relative sm:inset-auto w-full sm:w-[300px] shrink-0 border-r bg-background sm:bg-muted/30 flex flex-col h-full" data-testid="history-sidebar">
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h2 className="text-sm font-semibold">대화 이력</h2>
        <Button size="icon" variant="ghost" onClick={onClose} className="h-7 w-7" data-testid="button-close-history">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-8 px-4">
            <p className="text-sm text-muted-foreground">저장된 상담 이력이 없습니다.</p>
          </div>
        ) : (
          <div className="py-1">
            {sessions.map((session) => (
              <div
                key={session.id}
                className={`group flex items-start gap-2 px-4 py-3 cursor-pointer border-b border-border/50 transition-colors hover:bg-muted/50 ${
                  activeSessionId === session.id ? "bg-muted" : ""
                }`}
                onClick={() => onSelectSession(session)}
                data-testid={`session-item-${session.id}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {getModeLabel(session.mode, session.brand)}
                    </span>
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {getChatModeLabel(session.chatMode)}
                    </span>
                    {session.evaluation && (
                      <span className="text-[10px] font-semibold text-primary">
                        {(session.evaluation as any).overallScore}점
                      </span>
                    )}
                  </div>
                  {session.personaName && (
                    <p className="text-xs text-foreground truncate mb-0.5">{session.personaName}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground">{formatDate(session.createdAt)}</span>
                    <span className="text-[10px] text-muted-foreground">{session.messageCount}턴</span>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteMutation.mutate(session.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-destructive"
                  data-testid={`button-delete-session-${session.id}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
