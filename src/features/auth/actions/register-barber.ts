"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { barberRegisterSchema } from "../validators/auth-schema";
import type { Result } from "@/types/common";

export async function registerBarberAction(formData: {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
  shop_name: string;
  shop_address: string;
  shop_city: string;
  shop_phone?: string;
}): Promise<Result<{ message: string }>> {
  const parsed = barberRegisterSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const admin = createAdminClient();

  // 1. Create auth user with email auto-confirmed
  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: {
      full_name: parsed.data.full_name,
    },
  });

  if (authError || !authData.user) {
    if (authError?.message.includes("already been registered")) {
      return { success: false, error: "An account with this email already exists" };
    }
    return { success: false, error: authError?.message || "Failed to create account" };
  }

  // 2. Wait for profile trigger, then update role to barber
  await new Promise((r) => setTimeout(r, 1000));

  const { error: profileError } = await admin
    .from("profiles")
    .update({ role: "barber", full_name: parsed.data.full_name })
    .eq("id", authData.user.id);

  if (profileError) {
    return { success: false, error: "Account created but failed to set barber role" };
  }

  // 3. Create shop
  const slug = parsed.data.shop_name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const { error: shopError } = await admin.from("shops").insert({
    owner_id: authData.user.id,
    name: parsed.data.shop_name,
    slug: `${slug}-${Date.now().toString(36)}`,
    address: parsed.data.shop_address,
    city: parsed.data.shop_city,
    phone: parsed.data.shop_phone || null,
  });

  if (shopError) {
    return { success: false, error: "Account created but failed to create shop" };
  }

  return {
    success: true,
    data: { message: "Barber account and shop created successfully!" },
  };
}
