"use client";

import { useState, useCallback } from "react";
import { Clock, Users, Scissors } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ShopGrid } from "@/features/shops/components/shop-grid";
import { ShopSearch } from "@/features/shops/components/shop-search";
import { useShops } from "@/features/shops/hooks/use-shops";
import { APP_NAME } from "@/lib/utils/constants";

const features = [
  { icon: Clock, title: "Book Instantly", description: "Pick your barber, choose a time, and book in seconds." },
  { icon: Users, title: "Live Queue", description: "See real-time queue status before you visit." },
  { icon: Scissors, title: "Top Barbers", description: "Discover the best barber shops near you." },
];

export default function HomePage() {
  const [search, setSearch] = useState("");
  const { shops, loading } = useShops({ search });

  const handleSearch = useCallback((query: string) => {
    setSearch(query);
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="gradient-hero">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center md:py-28 md:px-6">
          <Badge variant="secondary" className="mb-4 px-4 py-1.5">
            No more waiting in line
          </Badge>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
            Book Your Barber,{" "}
            <span className="text-gradient">Skip the Wait</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Discover top barber shops, book appointments instantly, and see
            live queue status — all from your phone.
          </p>

          <div className="mx-auto mt-8 max-w-lg">
            <ShopSearch onSearch={handleSearch} />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
          <div className="grid gap-8 md:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">{feature.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shops */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold tracking-tight">
            {search ? `Results for "${search}"` : "Popular Shops"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {search ? `${shops.length} shops found` : "Discover barber shops near you"}
          </p>
        </div>

        <ShopGrid shops={shops} loading={loading} />
      </section>
    </div>
  );
}
