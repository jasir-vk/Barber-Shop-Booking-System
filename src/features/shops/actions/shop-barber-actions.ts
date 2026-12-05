"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Result } from "@/types/common";

export async function inviteBarberAction(
  shopId: string,
  email: string
): Promise<Result<{ message: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { data: shop } = await supabase
    .from("shops")
    .select("id, owner_id")
    .eq("id", shopId)
    .single();

  if (!shop || shop.owner_id !== user.id) {
    return { success: false, error: "Not authorized" };
  }

  // Look up the invited user by email via the admin API (profiles has no email column)
  const admin = createAdminClient();
  const normalizedEmail = email.trim().toLowerCase();
  let matchedUserId: string | null = null;

  let page = 1;
  while (!matchedUserId) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error || !data || data.users.length === 0) break;
    const match = data.users.find((u) => u.email?.toLowerCase() === normalizedEmail);
    if (match) matchedUserId = match.id;
    if (data.users.length < 200) break;
    page += 1;
  }

  if (!matchedUserId) {
    return {
      success: false,
      error: "No account found with that email. Ask them to register first.",
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", matchedUserId)
    .single();

  if (!profile) return { success: false, error: "That account has no profile" };

  const { error } = await supabase
    .from("shop_barbers")
    .upsert(
      { shop_id: shopId, barber_id: matchedUserId, role: "barber", status: "active" },
      { onConflict: "shop_id,barber_id" }
    );

  if (error) return { success: false, error: error.message };

  return { success: true, data: { message: "Barber added to shop" } };
}

export async function removeBarberAction(shopBarberId: string): Promise<Result<{ message: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const { data: row } = await supabase
    .from("shop_barbers")
    .select("id, role, shop_id, shops!inner(owner_id)")
    .eq("id", shopBarberId)
    .single<{ id: string; role: string; shop_id: string; shops: { owner_id: string } }>();

  if (!row) return { success: false, error: "Not found" };
  if (row.shops.owner_id !== user.id) return { success: false, error: "Not authorized" };
  if (row.role === "owner") return { success: false, error: "Cannot remove the shop owner" };

  const { error } = await supabase
    .from("shop_barbers")
    .update({ status: "removed" })
    .eq("id", shopBarberId);

  if (error) return { success: false, error: error.message };

  return { success: true, data: { message: "Barber removed" } };
}
