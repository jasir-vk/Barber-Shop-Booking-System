"use server";

import { createClient } from "@/lib/supabase/server";
import type { Result } from "@/types/common";

export async function createServiceAction(
  shopId: string,
  data: { name: string; description?: string; duration_minutes: number; price_cents: number }
): Promise<Result<{ id: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { data: service, error } = await supabase
    .from("services")
    .insert({ shop_id: shopId, ...data })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, data: { id: service.id } };
}

export async function updateServiceAction(
  serviceId: string,
  data: { name?: string; description?: string; duration_minutes?: number; price_cents?: number; is_active?: boolean }
): Promise<Result<{ message: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { error } = await supabase
    .from("services")
    .update(data)
    .eq("id", serviceId);

  if (error) return { success: false, error: error.message };
  return { success: true, data: { message: "Service updated" } };
}

export async function deleteServiceAction(serviceId: string): Promise<Result<{ message: string }>> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { error } = await supabase
    .from("services")
    .delete()
    .eq("id", serviceId);

  if (error) return { success: false, error: error.message };
  return { success: true, data: { message: "Service deleted" } };
}
