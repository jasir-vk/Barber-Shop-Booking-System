import { Badge } from "@/components/ui/badge";
import { SWAP_STATUSES } from "@/lib/utils/constants";
import type { SwapRequestStatus } from "@/types/common";

interface SwapStatusBadgeProps {
  status: SwapRequestStatus;
}

export function SwapStatusBadge({ status }: SwapStatusBadgeProps) {
  const config = SWAP_STATUSES[status];
  return (
    <Badge variant="outline" className={`border-0 font-medium ${config.color}`}>
      {config.label}
    </Badge>
  );
}
