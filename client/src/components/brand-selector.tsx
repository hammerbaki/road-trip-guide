import { type BrandType } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BrandSelectorProps {
  brand: BrandType;
  onBrandChange: (brand: BrandType) => void;
}

const brandOptions: { value: BrandType; label: string }[] = [
  { value: "blackyak", label: "블랙야크" },
  { value: "kleannara", label: "깨끗한나라" },
  { value: "kaim", label: "대한내과학회" },
];

export function BrandSelector({ brand, onBrandChange }: BrandSelectorProps) {
  return (
    <div className="flex items-center" data-testid="brand-selector">
      <Select value={brand} onValueChange={(v) => onBrandChange(v as BrandType)}>
        <SelectTrigger className="w-[160px]" data-testid="select-brand-trigger">
          <SelectValue placeholder="브랜드 선택..." />
        </SelectTrigger>
        <SelectContent>
          {brandOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value} data-testid={`select-brand-${opt.value}`}>
              <span className="font-medium">{opt.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
