"use client";

import { useState } from "react";
import { ArrowRightLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils/format";
import { respondSwapAction } from "../actions/respond-swap";
import type { SwapRequestWithBookings } from "../types/swap";

interface SwapNotificationProps {
  swap: SwapRequestWithBookings;
  onUpdate: () => void;
}

export function SwapNotification({ swap, onUpdate }: SwapNotificationProps) {
  const [loading, setLoading] = useState(false);

  async function handleRespond(action: "accept" | "decline") {
    setLoading(true);
    const result = await respondSwapAction(swap.id, action);
    if (result.success) {
      toast.success(result.data.message);
      onUpdate();
    } else {
      toast.error(result.error);
    }
    setLoading(false);
  }

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <ArrowRightLeft className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 space-y-2">
            <p className="text-sm font-medium">
              {swap.requester.full_name} wants to swap times
            </p>
            <div className="grid gap-1 text-xs text-muted-foreground">
              <p>Your slot: {formatDateTime(swap.target_booking.starts_at)}</p>
              <p>Their slot: {formatDateTime(swap.requester_booking.starts_at)}</p>
            </div>
            {swap.message && (
              <p className="text-xs italic text-muted-foreground">
                &quot;{swap.message}&quot;
              </p>
            )}
            <div className="flex gap-2 pt-1">
              <Button
                size="sm"
                onClick={() => handleRespond("accept")}
                disabled={loading}
              >
                {loading && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
                Accept
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleRespond("decline")}
                disabled={loading}
              >
                Decline
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
