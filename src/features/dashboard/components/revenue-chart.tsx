"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/utils/format";
import { format, parseISO } from "date-fns";
import type { DailyRevenue } from "../hooks/use-dashboard-stats";

interface RevenueChartProps {
  data: DailyRevenue[];
  loading: boolean;
}

function RevenueTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-popover-foreground">{format(parseISO(label), "MMM d")}</p>
      <p className="text-muted-foreground">{formatPrice(payload[0].value)}</p>
    </div>
  );
}

export function RevenueChart({ data, loading }: RevenueChartProps) {
  if (loading) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg">Revenue This Month</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  const hasRevenue = data.some((d) => d.revenue > 0);

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg">Revenue This Month</CardTitle>
      </CardHeader>
      <CardContent>
        {!hasRevenue ? (
          <p className="flex h-64 items-center justify-center text-sm text-muted-foreground">
            No completed bookings yet this month.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={256}>
            <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
              <XAxis
                dataKey="date"
                tickFormatter={(d) => format(parseISO(d), "d")}
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                stroke="var(--muted-foreground)"
              />
              <YAxis
                tickFormatter={(v) => formatPrice(v).replace(".00", "")}
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={56}
                stroke="var(--muted-foreground)"
              />
              <Tooltip content={<RevenueTooltip />} cursor={{ fill: "var(--muted)" }} />
              <Bar dataKey="revenue" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
