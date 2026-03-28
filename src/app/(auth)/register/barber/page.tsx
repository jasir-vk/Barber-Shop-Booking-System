import type { Metadata } from "next";
import { BarberRegisterForm } from "@/features/auth/components/barber-register-form";

export const metadata: Metadata = {
  title: "Register as Barber",
};

export default function BarberRegisterPage() {
  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-semibold tracking-tight">Register as a barber</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Create your account and set up your shop
        </p>
      </div>
      <BarberRegisterForm />
    </div>
  );
}
