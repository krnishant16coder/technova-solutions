import type { LucideIcon } from "lucide-react";
import {
  BrainCircuit,
  Cloud,
  Code2,
  Coffee,
  Globe,
  Layers,
  LifeBuoy,
  Plug,
  Rocket,
  Smartphone,
  Sparkles,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  Globe,
  Code2,
  BrainCircuit,
  Smartphone,
  Cloud,
  Coffee,
  Layers,
  Rocket,
  Plug,
  LifeBuoy,
};

export function serviceIcon(name: string | null | undefined): LucideIcon {
  if (!name) return Sparkles;
  return icons[name] ?? Sparkles;
}
