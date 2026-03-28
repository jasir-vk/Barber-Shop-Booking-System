"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import { PageHeader } from "@/components/shared/page-header";
import { ScheduleEditor } from "@/features/dashboard/components/schedule-editor";
import { useSchedule } from "@/features/dashboard/hooks/use-schedule";
import { Skeleton } from "@/components/ui/skeleton";

export default function SchedulePage() {
  const supabase = useSupabase();
  const [shopId, setShopId] = useState<string | null>(null);
  const [barberId, setBarberId] = useState<string | null>(null);

  useEffect(() => {
    async function getIds() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setBarberId(user.id);
      const { data: shop } = await supabase.from("shops").select("id").eq("owner_id", user.id).single();
      if (shop) setShopId(shop.id);
    }
    getIds();
  }, [supabase]);

  const { schedule, loading, refetch } = useSchedule(barberId);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Schedule"
        description="Set your weekly availability"
      />

      {loading || !shopId || !barberId ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : (
        <ScheduleEditor
          shopId={shopId}
          barberId={barberId}
          schedule={schedule}
          onSaved={refetch}
        />
      )}
    </div>
  );
}
