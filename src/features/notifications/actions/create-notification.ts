import { createClient } from "@/lib/supabase/server";
import type { NotificationType } from "@/types/common";

/**
 * Server-only helper (not a Server Action itself) for inserting a notification
 * from within other Server Actions — e.g. booking or swap actions.
 */
export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  message: string,
  link?: string
): Promise<void> {
  const supabase = await createClient();
  await supabase.from("notifications").insert({
    user_id: userId,
    type,
    title,
    message,
    link: link ?? null,
  });
}
