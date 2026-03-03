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
      <div className="flex flex-col gap-3 w-full" data-testid="persona-selector">
        <div className="grid grid-cols-2 gap-3">
          {personas.map((persona, index) => (
            <button
              key={persona.id}
              onClick={() => handleChange(persona.id)}
              className={`exec-card-interactive text-left p-5 ${selectedPersonaId === persona.id ? "exec-selected" : ""}`}
              data-testid={`select-persona-${persona.id}`}
            >
              <div className="flex items-start gap-3">
                <span
                  className="text-[13px] font-bold exec-gold-text shrink-0 mt-0.5"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="flex flex-col gap-1.5 min-w-0">
                  <span className="text-[14px] font-semibold leading-snug" style={{ color: 'hsl(30 6% 90%)' }}>
                    {persona.name}
                  </span>
                  <span className="text-[11px] leading-relaxed exec-text-muted line-clamp-2">
                    {persona.description}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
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
