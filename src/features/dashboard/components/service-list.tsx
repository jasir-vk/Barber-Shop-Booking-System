"use client";

import { useState } from "react";
import { Pencil, Trash2, Clock, Scissors } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ListSkeleton } from "@/components/shared/loading-skeleton";
import { formatPrice, formatDuration } from "@/lib/utils/format";
import { deleteServiceAction } from "../actions/service-actions";
import type { Service } from "@/types/database";

interface ServiceListProps {
  services: Service[];
  loading: boolean;
  onEdit: (service: Service) => void;
  onRefresh: () => void;
}

export function ServiceList({ services, loading, onEdit, onRefresh }: ServiceListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const result = await deleteServiceAction(deleteId);
    if (result.success) {
      toast.success("Service deleted");
      onRefresh();
    } else {
      toast.error(result.error);
    }
    setDeleting(false);
    setDeleteId(null);
  }

  if (loading) return <ListSkeleton items={3} />;

  if (services.length === 0) {
    return (
      <EmptyState
        icon={<Scissors className="h-16 w-16" />}
        title="No services yet"
        description="Add your first service to start accepting bookings."
      />
    );
  }

  return (
    <>
      <div className="space-y-3">
        {services.map((service) => (
          <Card key={service.id}>
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{service.name}</span>
                  {!service.is_active && (
                    <Badge variant="outline" className="text-xs">Inactive</Badge>
                  )}
                </div>
                {service.description && (
                  <p className="mt-0.5 text-xs text-muted-foreground">{service.description}</p>
                )}
                <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDuration(service.duration_minutes)}
                  </span>
                  <span className="font-medium text-foreground">
                    {formatPrice(service.price_cents)}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => onEdit(service)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setDeleteId(service.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Delete Service"
        description="This will permanently remove the service. Existing bookings won't be affected."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </>
  );
}
