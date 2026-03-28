import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { BookingStatus } from "@/types/common";

const timelineSteps = [
  { status: "pending", label: "Pending" },
  { status: "confirmed", label: "Confirmed" },
  { status: "in_progress", label: "In Progress" },
  { status: "completed", label: "Completed" },
] as const;

const statusOrder: Record<string, number> = {
  pending: 0,
  confirmed: 1,
  in_progress: 2,
  completed: 3,
  cancelled: -1,
  no_show: -1,
};

interface BookingStatusTimelineProps {
  status: BookingStatus;
}

export function BookingStatusTimeline({ status }: BookingStatusTimelineProps) {
  const currentIndex = statusOrder[status] ?? -1;
  const isCancelled = status === "cancelled" || status === "no_show";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Status</CardTitle>
      </CardHeader>
      <CardContent>
        {isCancelled ? (
          <p className="text-sm text-destructive font-medium">
            This booking has been {status === "cancelled" ? "cancelled" : "marked as no-show"}.
          </p>
        ) : (
          <div className="flex items-center gap-2">
            {timelineSteps.map((step, i) => {
              const isCompleted = i <= currentIndex;
              const isCurrent = i === currentIndex;

              return (
                <div key={step.status} className="flex items-center gap-2 flex-1">
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={cn(
                        "h-3 w-3 rounded-full",
                        isCompleted ? "bg-primary" : "bg-muted",
                        isCurrent && "ring-4 ring-primary/20"
                      )}
                    />
                    <span
                      className={cn(
                        "text-xs",
                        isCompleted ? "text-foreground font-medium" : "text-muted-foreground"
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                  {i < timelineSteps.length - 1 && (
                    <div
                      className={cn(
                        "h-0.5 flex-1",
                        i < currentIndex ? "bg-primary" : "bg-muted"
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
