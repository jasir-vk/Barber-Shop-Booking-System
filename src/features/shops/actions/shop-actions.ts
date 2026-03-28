"use server";

import { createClient } from "@/lib/supabase/server";
import type { Result } from "@/types/common";

export async function updateShopAction(
  shopId: string,
  data: {
    name?: string;
    description?: string;
    address?: string;
    city?: string;
    phone?: string;
    queue_enabled?: boolean;
  }
): Promise<Result<{ message: string }>> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { error } = await supabase
    .from("shops")
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq("id", shopId)
    .eq("owner_id", user.id);

  if (error) return { success: false, error: error.message };

  return { success: true, data: { message: "Shop updated successfully" } };
}
