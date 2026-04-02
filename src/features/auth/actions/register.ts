"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { registerSchema } from "../validators/auth-schema";
import type { Result } from "@/types/common";

export async function registerAction(formData: {
  full_name: string;
  email: string;
  password: string;
  confirm_password: string;
}): Promise<Result<{ message: string }>> {
  const parsed = registerSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const admin = createAdminClient();

  // Create user with email auto-confirmed (no verification email needed)
  const { error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: {
      full_name: parsed.data.full_name,
    },
  });

  if (error) {
    if (error.message.includes("already been registered")) {
      return { success: false, error: "An account with this email already exists" };
    }
    return { success: false, error: error.message };
  }

  return {
    success: true,
    data: { message: "Account created successfully!" },
  };
}
