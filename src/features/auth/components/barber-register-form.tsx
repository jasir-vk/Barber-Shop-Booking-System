"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { StepIndicator } from "@/components/ui/step-indicator";
import { barberRegisterSchema, type BarberRegisterInput } from "../validators/auth-schema";
import { registerBarberAction } from "../actions/register-barber";

const WIZARD_STEPS = ["Account", "Shop Details"];
const STEP_1_FIELDS = ["full_name", "email", "password", "confirm_password"] as const;

export function BarberRegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<BarberRegisterInput>({
    resolver: zodResolver(barberRegisterSchema),
    mode: "onTouched",
  });

  async function handleNext() {
    const ok = await trigger(STEP_1_FIELDS);
    if (ok) setStep(2);
  }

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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <StepIndicator steps={WIZARD_STEPS} currentStep={step} />

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="space-y-4"
        >
          {step === 1 && (
            <>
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
                  <PasswordInput id="password" placeholder="At least 6 characters" {...register("password")} />
                  {errors.password && (
                    <p className="text-xs text-destructive">{errors.password.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm_password">Confirm Password</Label>
                  <PasswordInput id="confirm_password" placeholder="Confirm password" {...register("confirm_password")} />
                  {errors.confirm_password && (
                    <p className="text-xs text-destructive">{errors.confirm_password.message}</p>
                  )}
                </div>
              </div>

              <Button type="button" onClick={handleNext} className="w-full">
                Next
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </>
          )}

          {step === 2 && (
            <>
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

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  disabled={loading}
                  className="flex-1"
                >
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Barber Account
                </Button>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-primary hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </form>
  );
}
