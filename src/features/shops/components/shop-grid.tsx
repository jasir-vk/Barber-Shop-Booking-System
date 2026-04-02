"use client";

import Link from "next/link";
import { Scissors, Store, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import { ShopCard } from "./shop-card";
import type { ShopWithServices } from "../types/shop";

interface ShopGridProps {
  shops: ShopWithServices[];
  loading: boolean;
}

function RegisterShopCTA() {
  return (
    <Link href="/register/barber">
      <Card className="group h-full overflow-hidden border-2 border-dashed border-primary/30 bg-primary/5 transition-all hover:border-primary/60 hover:shadow-lg hover:-translate-y-1">
        <CardContent className="flex flex-col items-center justify-center h-full min-h-[280px] p-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-4">
            <Store className="h-7 w-7 text-primary" />
          </div>
          <h3 className="font-semibold text-lg">Own a barber shop?</h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-[220px]">
            Register your shop and start accepting online bookings today.
          </p>
          <Button variant="outline" className="mt-4 gap-2 group-hover:gap-3 transition-all">
            Register Your Shop
            <ArrowRight className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </Link>
  );
}

export function ShopGrid({ shops, loading }: ShopGridProps) {
  if (loading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (shops.length === 0) {
    return (
      <div className="space-y-8">
        <EmptyState
          icon={<Scissors className="h-16 w-16" />}
          title="No shops found"
          description="Try a different search or check back later."
        />
        <div className="mx-auto max-w-md">
          <RegisterShopCTA />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {shops.map((shop) => (
        <ShopCard key={shop.id} shop={shop} />
      ))}
      <RegisterShopCTA />
    </div>
  );
}
