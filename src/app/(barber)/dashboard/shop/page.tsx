"use client";

import { useEffect, useState } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import { PageHeader } from "@/components/shared/page-header";
import { ShopForm } from "@/features/shops/components/shop-form";
import { BarberManagement } from "@/features/dashboard/components/barber-management";
import { Skeleton } from "@/components/ui/skeleton";
import type { Shop } from "@/types/database";

export default function ShopSettingsPage() {
  const supabase = useSupabase();
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getShop() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("shops")
        .select("*")
        .eq("owner_id", user.id)
        .single();

      if (data) setShop(data);
      setLoading(false);
    }
    getShop();
  }, [supabase]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Shop Settings"
        description="Manage your shop profile"
      />

      {loading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : shop ? (
        <>
          <ShopForm shop={shop} />
          <BarberManagement shopId={shop.id} />
        </>
      ) : (
        <p className="text-muted-foreground">No shop found. Please register as a barber first.</p>
      )}
    </div>
  );
}
