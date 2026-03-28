"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { serviceSchema, type ServiceInput } from "../validators/service-schema";
import { createServiceAction, updateServiceAction } from "../actions/service-actions";
import type { Service } from "@/types/database";

interface ServiceFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shopId: string;
  service?: Service | null;
  onSuccess: () => void;
}

export function ServiceForm({ open, onOpenChange, shopId, service, onSuccess }: ServiceFormProps) {
  const [loading, setLoading] = useState(false);
  const isEditing = !!service;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ServiceInput>({
    resolver: zodResolver(serviceSchema),
    defaultValues: service
      ? {
          name: service.name,
          description: service.description || "",
          duration_minutes: service.duration_minutes,
          price_cents: service.price_cents,
        }
      : { name: "", description: "", duration_minutes: 30, price_cents: 2000 },
  });

  async function onSubmit(data: ServiceInput) {
    setLoading(true);

    const result = isEditing
      ? await updateServiceAction(service!.id, data)
      : await createServiceAction(shopId, data);

    if (result.success) {
      toast.success(isEditing ? "Service updated" : "Service created");
      reset();
      onOpenChange(false);
      onSuccess();
    } else {
      toast.error(result.error);
    }
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Service" : "Add Service"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update the service details." : "Add a new service to your shop."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Service Name</Label>
            <Input id="name" placeholder="e.g. Haircut" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea id="description" rows={2} placeholder="Brief description" {...register("description")} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                {...register("duration_minutes", { valueAsNumber: true })}
              />
              {errors.duration_minutes && (
                <p className="text-xs text-destructive">{errors.duration_minutes.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price (cents)</Label>
              <Input
                id="price"
                type="number"
                {...register("price_cents", { valueAsNumber: true })}
              />
              {errors.price_cents && (
                <p className="text-xs text-destructive">{errors.price_cents.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
