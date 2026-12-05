"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { Clock, Users, Scissors, Store, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShopGrid } from "@/features/shops/components/shop-grid";
import { ShopSearch } from "@/features/shops/components/shop-search";
import { PullToRefresh } from "@/components/shared/pull-to-refresh";
import { useShops } from "@/features/shops/hooks/use-shops";
import { APP_NAME } from "@/lib/utils/constants";

const features = [
  { icon: Clock, title: "Book Instantly", description: "Pick your barber, choose a time, and book in seconds." },
  { icon: Users, title: "Live Queue", description: "See real-time queue status before you visit." },
  { icon: Scissors, title: "Top Barbers", description: "Discover the best barber shops near you." },
];

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const { shops, allCities, loading, refetch } = useShops({ search, city });

  const handleSearch = useCallback((query: string) => {
    setSearch(query);
  }, []);

  const handleCityChange = useCallback((c: string) => {
    setCity(c);
  }, []);

  return (
    <PullToRefresh onRefresh={refetch}>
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
            <ShopSearch onSearch={handleSearch} onCityChange={handleCityChange} cities={allCities} />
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
            {search || city
              ? `Results${search ? ` for "${search}"` : ""}${city ? ` in ${city}` : ""}`
              : "Popular Shops"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {search || city ? `${shops.length} shops found` : "Discover barber shops near you"}
          </p>
        </div>

        <ShopGrid shops={shops} loading={loading} />
      </section>

      {/* Barber CTA */}
      <section className="border-t bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
          <div className="flex flex-col items-center text-center md:flex-row md:text-left md:justify-between md:items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
                <Store className="h-7 w-7 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Are you a barber?</h3>
                <p className="mt-1 text-sm text-muted-foreground max-w-md">
                  Join BarberBook and start managing your bookings online. Set up your shop in minutes.
                </p>
              </div>
            </div>
            <Link href="/register/barber">
              <Button size="lg" className="gap-2">
                Register Your Shop
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PullToRefresh>
  );
}
