"use server";

import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "../validators/auth-schema";
import type { Result } from "@/types/common";

export async function loginAction(formData: {
  email: string;
  password: string;
}): Promise<Result<{ role: string }>> {
  const parsed = loginSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "Failed to get user" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  return { success: true, data: { role: profile?.role || "customer" } };
}
