import { type AgentMode, type BrandType, type Persona, blackyakPersonas, kleannaraPersonas, kaimPersonas, careerPersonas, clevelPersonas } from "@shared/schema";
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
  onPersonaChange: (personaId: string, randomPrompt?: string) => void;
}

export function PersonaSelector({ mode, brand, selectedPersonaId, onPersonaChange }: PersonaSelectorProps) {
  let personas: Persona[];
  if (mode === "brand") {
    personas = brand === "kaim" ? kaimPersonas : brand === "kleannara" ? kleannaraPersonas : blackyakPersonas;
  } else if (mode === "clevel") {
    personas = clevelPersonas;
  } else {
    personas = careerPersonas;
  }

  const selectorLabel = mode === "clevel"
    ? "AI CEO 시나리오 선택"
    : "성능 개선을 위한 고객 페르소나 선택";

  const handleChange = (personaId: string) => {
    const persona = personas.find(p => p.id === personaId);
    if (persona?.prompts && persona.prompts.length > 0) {
      const randomIndex = Math.floor(Math.random() * persona.prompts.length);
      onPersonaChange(personaId, persona.prompts[randomIndex]);
    } else {
      onPersonaChange(personaId);
    }
  };

  return (
    <div className="flex items-center gap-2" data-testid="persona-selector">
      <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0">{selectorLabel}</span>
      <Select value={selectedPersonaId || ""} onValueChange={handleChange}>
        <SelectTrigger className="w-[220px]" data-testid="select-persona-trigger">
          <SelectValue placeholder="선택..." />
        </SelectTrigger>
        <SelectContent>
          {personas.map((persona) => (
            <SelectItem key={persona.id} value={persona.id} data-testid={`select-persona-${persona.id}`}>
              <span className="text-sm">{persona.name}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
