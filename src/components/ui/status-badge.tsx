import { Badge } from "@/components/ui/badge";
import { getStatusColor, getStatusLabel } from "@/lib/utils";
import { type LucideIcon } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  icon?: LucideIcon;
}

export function StatusBadge({ status, icon: Icon }: StatusBadgeProps) {
  return (
    <Badge variant="secondary" className={getStatusColor(status)}>
      {Icon && <Icon className="w-3 h-3 mr-1" />}
      {getStatusLabel(status)}
    </Badge>
  );
}
