"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ShopHeader } from "@/features/shops/components/shop-header";
import { ShopInfo } from "@/features/shops/components/shop-info";
import { BarberList } from "@/features/shops/components/barber-list";
import { BookingWizard } from "@/features/booking/components/booking-wizard";
import { SlotStatusView } from "@/features/booking/components/slot-status-view";
import { ReviewList } from "@/features/reviews/components/review-list";
import { useShop } from "@/features/shops/hooks/use-shop";
import { useShopBarbers } from "@/features/shops/hooks/use-shop-barbers";
import { useUser } from "@/features/auth/hooks/use-user";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, LogIn } from "lucide-react";

export default function ShopDetailPage({
  params,
}: {
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = use(params);
  const { shop, loading } = useShop(shopId);
  const { barbers: shopBarbers, loading: barbersLoading } = useShopBarbers(shopId);
  const { user, loading: authLoading } = useUser();
  const [showWizard, setShowWizard] = useState(false);

  const isLoggedIn = !!user;

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 space-y-6">
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 text-center">
        <h2 className="text-xl font-semibold">Shop not found</h2>
        <p className="mt-2 text-muted-foreground">This shop doesn&apos;t exist or is no longer active.</p>
        <Link href="/"><Button className="mt-4">Go Home</Button></Link>
      </div>
    );
  }

  const activeServices = shop.services?.filter((s) => s.is_active) ?? [];
  const barbers = !barbersLoading && shopBarbers.length > 0
    ? shopBarbers
    : shop.owner
    ? [shop.owner]
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 space-y-6">
      <ShopHeader shop={shop} avgRating={shop.avgRating} reviewCount={shop.reviewCount} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Today's slot visibility */}
          {shop.owner && (
            <SlotStatusView shopId={shop.id} barberId={shop.owner.id} />
          )}

          {/* Booking section */}
          {showWizard && isLoggedIn ? (
            <Card>
              <CardContent className="p-6">
                <BookingWizard
                  shopId={shop.id}
                  services={activeServices}
                  barbers={barbers}
                  onCancel={() => setShowWizard(false)}
                />
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 text-center space-y-3">
                {!authLoading && (
                  isLoggedIn ? (
                    <Button size="lg" onClick={() => setShowWizard(true)}>
                      Book Appointment
                    </Button>
                  ) : (
                    <>
                      <Link href={`/login?redirect=/shops/${shop.id}`}>
                        <Button size="lg" className="gap-2">
                          <LogIn className="h-4 w-4" />
                          Login to Book
                        </Button>
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        Don&apos;t have an account?{" "}
                        <Link
                          href={`/register?redirect=/shops/${shop.id}`}
                          className="text-primary hover:underline font-medium"
                        >
                          Register here
                        </Link>
                      </p>
                    </>
                  )
                )}
              </CardContent>
            </Card>
          )}

          {barbers.length > 0 && <BarberList barbers={barbers} />}

          <ReviewList reviews={shop.reviews ?? []} avgRating={shop.avgRating ?? null} />
        </div>

        <div className="space-y-6">
          <ShopInfo shop={shop} />

          {shop.queue_enabled && (
            <Card>
              <CardContent className="p-4">
                <Link href={`/shops/${shop.id}/queue`}>
                  <Button variant="outline" className="w-full gap-2">
                    <Users className="h-4 w-4" />
                    View Live Queue
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
