import { type AgentMode, type BrandType, type Persona, blackyakPersonas, kleannaraPersonas, careerPersonas } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PersonaSelectorProps {
  mode: AgentMode;
  brand: BrandType;
  selectedPersonaId: string | null;
  onPersonaChange: (personaId: string) => void;
}

export function PersonaSelector({ mode, brand, selectedPersonaId, onPersonaChange }: PersonaSelectorProps) {
  let personas: Persona[];
  if (mode === "brand") {
    personas = brand === "kleannara" ? kleannaraPersonas : blackyakPersonas;
  } else {
    personas = careerPersonas;
  }

  return (
    <div className="flex items-center" data-testid="persona-selector">
      <Select value={selectedPersonaId || ""} onValueChange={onPersonaChange}>
        <SelectTrigger className="w-[240px]" data-testid="select-persona-trigger">
          <SelectValue placeholder="페르소나 선택..." />
        </SelectTrigger>
        <SelectContent>
          {personas.map((persona) => (
            <SelectItem key={persona.id} value={persona.id} data-testid={`select-persona-${persona.id}`}>
              <span className="font-medium">{persona.name}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
