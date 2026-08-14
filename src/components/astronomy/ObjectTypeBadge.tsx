import Badge from "@/components/ui/Badge";
import type { ObjectType } from "@/types/astronomy";

interface ObjectTypeBadgeProps {
  type: ObjectType;
  label?: string;
}

const config: Record<ObjectType, { label: string; color: "yellow" | "blue" | "purple" }> = {
  star: { label: "★ Star", color: "yellow" },
  exoplanet: { label: "⬤ Exoplanet", color: "blue" },
  galaxy: { label: "◎ Galaxy", color: "purple" },
};

export default function ObjectTypeBadge({ type, label }: ObjectTypeBadgeProps) {
  const { label: defaultLabel, color } = config[type];
  return <Badge color={color}>{label ?? defaultLabel}</Badge>;
}
