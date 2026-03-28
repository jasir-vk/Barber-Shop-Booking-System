"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import { PageHeader } from "@/components/shared/page-header";
import { AppointmentTable } from "@/features/dashboard/components/appointment-table";
import { Skeleton } from "@/components/ui/skeleton";

export default function AppointmentsPage() {
  const supabase = useSupabase();
  const [shopId, setShopId] = useState<string | null>(null);

  useEffect(() => {
    async function getShop() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: shop } = await supabase.from("shops").select("id").eq("owner_id", user.id).single();
      if (shop) setShopId(shop.id);
    }
    getShop();
  }, [supabase]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Appointments"
        description="Manage all your appointments"
      />
      {shopId ? (
        <AppointmentTable shopId={shopId} />
      ) : (
        <Skeleton className="h-64 w-full rounded-xl" />
      )}
    </div>
  );
}
