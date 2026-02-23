import { type BrandType } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2 } from "lucide-react";

interface BrandSelectorProps {
  brand: BrandType;
  onBrandChange: (brand: BrandType) => void;
}

const brandOptions: { value: BrandType; label: string; sublabel: string }[] = [
  { value: "blackyak", label: "블랙야크", sublabel: "Black Yak" },
  { value: "kleannara", label: "깨끗한나라", sublabel: "KleanNara" },
];

export function BrandSelector({ brand, onBrandChange }: BrandSelectorProps) {
  return (
    <div className="flex items-center gap-2" data-testid="brand-selector">
      <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
      <Select value={brand} onValueChange={(v) => onBrandChange(v as BrandType)}>
        <SelectTrigger className="w-[200px]" data-testid="select-brand-trigger">
          <SelectValue placeholder="브랜드 선택..." />
        </SelectTrigger>
        <SelectContent>
          {brandOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value} data-testid={`select-brand-${opt.value}`}>
              <span className="font-medium">{opt.label}</span>
              <span className="text-muted-foreground ml-1 text-xs">({opt.sublabel})</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
