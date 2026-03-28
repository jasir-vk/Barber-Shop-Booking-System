"use server";

import { createClient } from "@/lib/supabase/server";
import type { Result } from "@/types/common";

export async function cancelSwapAction(
  swapId: string
): Promise<Result<{ message: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { error } = await supabase
    .from("swap_requests")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("id", swapId)
    .eq("requester_id", user.id)
    .eq("status", "pending");

  if (error) return { success: false, error: error.message };

  return { success: true, data: { message: "Swap request cancelled" } };
}
