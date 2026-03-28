"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { barberRegisterSchema, type BarberRegisterInput } from "../validators/auth-schema";
import { registerBarberAction } from "../actions/register-barber";

export function BarberRegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BarberRegisterInput>({
    resolver: zodResolver(barberRegisterSchema),
  });

  async function onSubmit(data: BarberRegisterInput) {
    setLoading(true);
    const result = await registerBarberAction(data);

    if (!result.success) {
      toast.error(result.error);
      setLoading(false);
      return;
    }

    toast.success(result.data.message);
    router.push("/login");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Personal Info */}
      <div className="space-y-2">
        <Label htmlFor="full_name">Full Name</Label>
        <Input id="full_name" placeholder="John Doe" {...register("full_name")} />
        {errors.full_name && (
          <p className="text-xs text-destructive">{errors.full_name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" placeholder="At least 6 characters" {...register("password")} />
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm_password">Confirm Password</Label>
          <Input id="confirm_password" type="password" placeholder="Confirm password" {...register("confirm_password")} />
          {errors.confirm_password && (
            <p className="text-xs text-destructive">{errors.confirm_password.message}</p>
          )}
        </div>
      </div>

      <Separator />

      {/* Shop Info */}
      <p className="text-sm font-medium text-muted-foreground">Shop Details</p>

      <div className="space-y-2">
        <Label htmlFor="shop_name">Shop Name</Label>
        <Input id="shop_name" placeholder="Classic Cuts Barbershop" {...register("shop_name")} />
        {errors.shop_name && (
          <p className="text-xs text-destructive">{errors.shop_name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="shop_address">Address</Label>
        <Input id="shop_address" placeholder="123 Main Street" {...register("shop_address")} />
        {errors.shop_address && (
          <p className="text-xs text-destructive">{errors.shop_address.message}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="shop_city">City</Label>
          <Input id="shop_city" placeholder="New York" {...register("shop_city")} />
          {errors.shop_city && (
            <p className="text-xs text-destructive">{errors.shop_city.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="shop_phone">Phone (optional)</Label>
          <Input id="shop_phone" placeholder="+1 234 567 8900" {...register("shop_phone")} />
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Create Barber Account
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-primary hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </form>
  );
}
