"use client";

import { Scissors } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { CardSkeleton } from "@/components/shared/loading-skeleton";
import { ShopCard } from "./shop-card";
import type { ShopWithServices } from "../types/shop";

interface ShopGridProps {
  shops: ShopWithServices[];
  loading: boolean;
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
      <EmptyState
        icon={<Scissors className="h-16 w-16" />}
        title="No shops found"
        description="Try a different search or check back later."
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {shops.map((shop) => (
        <ShopCard key={shop.id} shop={shop} />
      ))}
    </div>
  );
}
