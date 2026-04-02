"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod/v4";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { updateShopAction } from "../actions/shop-actions";
import { ShopImageUpload } from "./shop-image-upload";
import type { Shop } from "@/types/database";

const shopSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  address: z.string().min(5, "Address must be at least 5 characters"),
  city: z.string().min(2, "City is required"),
  phone: z.string().optional(),
  queue_enabled: z.boolean(),
});

type ShopInput = z.infer<typeof shopSchema>;

interface ShopFormProps {
  shop: Shop;
}

export function ShopForm({ shop }: ShopFormProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ShopInput>({
    resolver: zodResolver(shopSchema),
    defaultValues: {
      name: shop.name,
      description: shop.description || "",
      address: shop.address,
      city: shop.city,
      phone: shop.phone || "",
      queue_enabled: shop.queue_enabled,
    },
  });

  const queueEnabled = watch("queue_enabled");

  async function onSubmit(data: ShopInput) {
    setLoading(true);
    const result = await updateShopAction(shop.id, data);

    if (result.success) {
      toast.success(result.data.message);
    } else {
      toast.error(result.error);
    }
    setLoading(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Shop Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <ShopImageUpload
            shopId={shop.id}
            currentImageUrl={shop.image_url}
            onUploaded={() => {}}
          />

          <div className="space-y-2">
            <Label htmlFor="name">Shop Name</Label>
            <Input id="name" {...register("name")} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={3} {...register("description")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" {...register("address")} />
            {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" {...register("city")} />
              {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" {...register("phone")} />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="text-sm font-medium">Enable Walk-in Queue</p>
              <p className="text-xs text-muted-foreground">Allow customers to join a live queue</p>
            </div>
            <Switch
              checked={queueEnabled}
              onCheckedChange={(checked) => setValue("queue_enabled", checked)}
            />
          </div>

          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
