import { type AgentMode, type Persona, brandPersonas, careerPersonas } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User } from "lucide-react";

interface PersonaSelectorProps {
  mode: AgentMode;
  selectedPersonaId: string | null;
  onPersonaChange: (personaId: string) => void;
}

export function PersonaSelector({ mode, selectedPersonaId, onPersonaChange }: PersonaSelectorProps) {
  const personas: Persona[] = mode === "brand" ? brandPersonas : careerPersonas;

  return (
    <div className="flex items-center gap-2" data-testid="persona-selector">
      <User className="w-4 h-4 text-muted-foreground shrink-0" />
      <Select value={selectedPersonaId || ""} onValueChange={onPersonaChange}>
        <SelectTrigger className="w-[240px]" data-testid="select-persona-trigger">
          <SelectValue placeholder="페르소나 선택..." />
        </SelectTrigger>
        <SelectContent>
          {personas.map((persona) => (
            <SelectItem key={persona.id} value={persona.id} data-testid={`select-persona-${persona.id}`}>
              <div className="flex flex-col">
                <span className="font-medium">{persona.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
