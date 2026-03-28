"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useSupabase } from "@/providers/supabase-provider";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { ServiceList } from "@/features/dashboard/components/service-list";
import { ServiceForm } from "@/features/dashboard/components/service-form";
import { useServices } from "@/features/dashboard/hooks/use-services";
import type { Service } from "@/types/database";

export default function ServicesPage() {
  const supabase = useSupabase();
  const [shopId, setShopId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  useEffect(() => {
    async function getShop() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: shop } = await supabase.from("shops").select("id").eq("owner_id", user.id).single();
      if (shop) setShopId(shop.id);
    }
    getShop();
  }, [supabase]);

  const { services, loading, refetch } = useServices(shopId);

  function handleEdit(service: Service) {
    setEditingService(service);
    setFormOpen(true);
  }

  function handleAdd() {
    setEditingService(null);
    setFormOpen(true);
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Services"
        description="Manage the services you offer"
        action={
          <Button onClick={handleAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Add Service
          </Button>
        }
      />

      <ServiceList
        services={services}
        loading={loading}
        onEdit={handleEdit}
        onRefresh={refetch}
      />

      {shopId && (
        <ServiceForm
          open={formOpen}
          onOpenChange={setFormOpen}
          shopId={shopId}
          service={editingService}
          onSuccess={refetch}
        />
      )}
    </div>
  );
}
