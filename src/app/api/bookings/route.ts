import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json();
  const { shop_id, barber_id, service_id, starts_at, ends_at, notes } = body;

  if (!shop_id || !barber_id || !service_id || !starts_at || !ends_at) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const { data: service } = await supabase
    .from("services")
    .select("price_cents")
    .eq("id", service_id)
    .single();

  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      customer_id: user.id,
      shop_id,
      barber_id,
      service_id,
      starts_at,
      ends_at,
      price_cents: service.price_cents,
      notes: notes || null,
      status: "confirmed",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ booking }, { status: 201 });
}
