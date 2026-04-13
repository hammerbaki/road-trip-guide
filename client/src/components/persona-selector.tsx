import { type AgentMode, type BrandType, type Persona, blackyakPersonas, kleannaraPersonas, kaimPersonas, careerPersonas, clevelPersonas, conferencePersonas, samsungIRPersonas } from "@shared/schema";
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

const CLEVEL_CHIP_LABELS: Record<string, string> = {
  "clevel-1": "AI 전사 전략",
  "clevel-2": "정부 정책 대응",
  "clevel-3": "조직 문화 혁신",
  "clevel-4": "ESG 딜레마",
};

export function PersonaSelector({ mode, brand, selectedPersonaId, onPersonaChange }: PersonaSelectorProps) {
  let personas: Persona[];
  if (mode === "brand") {
    personas = brand === "kaim" ? kaimPersonas : brand === "kleannara" ? kleannaraPersonas : blackyakPersonas;
  } else if (mode === "clevel") {
    personas = clevelPersonas;
  } else if (mode === "conference") {
    personas = conferencePersonas;
  } else if (mode === "samsung-ir") {
    personas = samsungIRPersonas;
  } else if (mode === "namyeongdong") {
    personas = [];
  } else {
    personas = careerPersonas;
  }

  const handleChange = (personaId: string) => {
    const persona = personas.find(p => p.id === personaId);
    if (persona?.prompts && persona.prompts.length > 0) {
      const randomIndex = Math.floor(Math.random() * persona.prompts.length);
      onPersonaChange(personaId, persona.prompts[randomIndex]);
    } else {
      onPersonaChange(personaId);
    }
  };

  if (mode === "clevel") {
    return (
      <div className="flex flex-wrap gap-1.5 sm:gap-2" data-testid="persona-selector">
        {personas.map((persona) => (
          <button
            key={persona.id}
            onClick={() => handleChange(persona.id)}
            className={`exec-chip ${selectedPersonaId === persona.id ? "exec-chip-active" : ""}`}
            data-testid={`select-persona-${persona.id}`}
          >
            {CLEVEL_CHIP_LABELS[persona.id] || persona.name}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2" data-testid="persona-selector">
      <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0">성능 개선을 위한 고객 페르소나 선택</span>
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
