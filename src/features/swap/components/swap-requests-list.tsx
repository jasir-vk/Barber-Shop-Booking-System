"use client";

import { ArrowRightLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SwapStatusBadge } from "./swap-status-badge";
import { formatDateTime } from "@/lib/utils/format";
import { EmptyState } from "@/components/shared/empty-state";
import type { SwapRequestWithBookings } from "../types/swap";
import type { SwapRequestStatus } from "@/types/common";

interface SwapRequestsListProps {
  swaps: SwapRequestWithBookings[];
  type: "incoming" | "outgoing";
}

export function SwapRequestsList({ swaps, type }: SwapRequestsListProps) {
  if (swaps.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">
        {type === "incoming" ? "Incoming Swap Requests" : "Your Swap Requests"}
      </h3>
      {swaps.map((swap) => (
        <Card key={swap.id}>
          <CardContent className="flex items-center gap-3 p-3">
            <ArrowRightLeft className="h-4 w-4 text-muted-foreground shrink-0" />
            <div className="flex-1 text-sm">
              <span className="font-medium">
                {type === "incoming"
                  ? swap.requester.full_name
                  : swap.target.full_name}
              </span>
              <span className="text-muted-foreground mx-1">·</span>
              <span className="text-muted-foreground">
                {formatDateTime(
                  type === "incoming"
                    ? swap.requester_booking.starts_at
                    : swap.target_booking.starts_at
                )}
              </span>
            </div>
            <SwapStatusBadge status={swap.status as SwapRequestStatus} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
