"use client";

import { useState, useEffect } from "react";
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
import { serviceSchema, type ServiceInput, dollarsToCents, centsToDollars } from "../validators/service-schema";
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
          price_dollars: centsToDollars(service.price_cents),
        }
      : { name: "", description: "", duration_minutes: 30, price_dollars: 20 },
  });

  // Reset form values when service prop changes (switching between add/edit)
  useEffect(() => {
    if (open) {
      reset(
        service
          ? {
              name: service.name,
              description: service.description || "",
              duration_minutes: service.duration_minutes,
              price_dollars: centsToDollars(service.price_cents),
            }
          : { name: "", description: "", duration_minutes: 30, price_dollars: 20 }
      );
    }
  }, [open, service, reset]);

  async function onSubmit(data: ServiceInput) {
    setLoading(true);

    // Convert dollars to cents for storage
    const payload = {
      name: data.name,
      description: data.description,
      duration_minutes: data.duration_minutes,
      price_cents: dollarsToCents(data.price_dollars),
    };

    const result = isEditing
      ? await updateServiceAction(service!.id, payload)
      : await createServiceAction(shopId, payload);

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
              <Label htmlFor="price">Price ($)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="1"
                  className="pl-7"
                  placeholder="25.00"
                  {...register("price_dollars", { valueAsNumber: true })}
                />
              </div>
              {errors.price_dollars && (
                <p className="text-xs text-destructive">{errors.price_dollars.message}</p>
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
