"use server";

import { createClient } from "@/lib/supabase/server";
import type { Result } from "@/types/common";

export async function upsertScheduleAction(
  shopId: string,
  barberId: string,
  data: { day_of_week: number; start_time: string; end_time: string; is_available: boolean }
): Promise<Result<{ message: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { error } = await supabase
    .from("barber_schedules")
    .upsert(
      { shop_id: shopId, barber_id: barberId, ...data },
      { onConflict: "barber_id,day_of_week" }
    );

  if (error) return { success: false, error: error.message };
  return { success: true, data: { message: "Schedule updated" } };
}

export async function addOverrideAction(
  barberId: string,
  data: { date: string; is_available: boolean; start_time?: string; end_time?: string; reason?: string }
): Promise<Result<{ message: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { error } = await supabase
    .from("schedule_overrides")
    .upsert(
      { barber_id: barberId, ...data },
      { onConflict: "barber_id,date" }
    );

  if (error) return { success: false, error: error.message };
  return { success: true, data: { message: "Override added" } };
}

export async function deleteOverrideAction(overrideId: string): Promise<Result<{ message: string }>> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("schedule_overrides")
    .delete()
    .eq("id", overrideId);

  if (error) return { success: false, error: error.message };
  return { success: true, data: { message: "Override removed" } };
}
