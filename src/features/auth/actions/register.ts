"use server";

import { createClient } from "@/lib/supabase/server";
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

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.full_name,
      },
    },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return {
    success: true,
    data: { message: "Account created successfully!" },
  };
}
