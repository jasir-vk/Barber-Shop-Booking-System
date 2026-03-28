"use server";

import { createClient } from "@/lib/supabase/server";
import type { Result } from "@/types/common";

export async function respondSwapAction(
  swapId: string,
  action: "accept" | "decline"
): Promise<Result<{ message: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  // Verify user is the target
  const { data: swap } = await supabase
    .from("swap_requests")
    .select("target_id, status")
    .eq("id", swapId)
    .single();

  if (!swap) return { success: false, error: "Swap request not found" };
  if (swap.target_id !== user.id) return { success: false, error: "Not authorized" };
  if (swap.status !== "pending") return { success: false, error: "Swap is no longer pending" };

  if (action === "decline") {
    const { error } = await supabase
      .from("swap_requests")
      .update({ status: "declined", updated_at: new Date().toISOString() })
      .eq("id", swapId);

    if (error) return { success: false, error: error.message };
    return { success: true, data: { message: "Swap declined" } };
  }

  // Accept — call the atomic swap function
  const { error } = await supabase.rpc("execute_swap", { p_swap_id: swapId });

  if (error) return { success: false, error: error.message };

  return { success: true, data: { message: "Swap completed! Times have been swapped." } };
}
