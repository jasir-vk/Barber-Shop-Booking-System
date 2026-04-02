"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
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
    image_url?: string | null;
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

export async function uploadShopImageAction(
  shopId: string,
  formData: FormData
): Promise<Result<{ url: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const file = formData.get("file") as File;
  if (!file) return { success: false, error: "No file provided" };

  if (!file.type.startsWith("image/")) {
    return { success: false, error: "File must be an image" };
  }

  if (file.size > 5 * 1024 * 1024) {
    return { success: false, error: "Image must be less than 5MB" };
  }

  const admin = createAdminClient();

  // Upload to storage using admin client
  const ext = file.name.split(".").pop();
  const fileName = `${shopId}/${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await admin.storage
    .from("shop-images")
    .upload(fileName, buffer, { contentType: file.type, upsert: true });

  if (uploadError) {
    return { success: false, error: "Upload failed: " + uploadError.message };
  }

  // Get public URL
  const { data: urlData } = admin.storage
    .from("shop-images")
    .getPublicUrl(fileName);

  // Update shop with new image URL
  const { error: updateError } = await supabase
    .from("shops")
    .update({ image_url: urlData.publicUrl, updated_at: new Date().toISOString() })
    .eq("id", shopId)
    .eq("owner_id", user.id);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  return { success: true, data: { url: urlData.publicUrl } };
}
