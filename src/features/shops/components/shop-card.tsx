"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Scissors, Users, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils/format";
import { useUser } from "@/features/auth/hooks/use-user";
import type { ShopWithServices } from "../types/shop";

interface ShopCardProps {
  shop: ShopWithServices;
}

export function ShopCard({ shop }: ShopCardProps) {
  const router = useRouter();
  const { user } = useUser();
  const activeServices = shop.services?.filter((s) => s.is_active) ?? [];
  const minPrice = activeServices.length
    ? Math.min(...activeServices.map((s) => s.price_cents))
    : null;

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    if (user) {
      router.push(`/shops/${shop.id}`);
    } else {
      router.push(`/login?redirect=/shops/${shop.id}`);
    }
  }

  return (
    <div onClick={handleClick} className="cursor-pointer">
      <Card className="group overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
        {/* Image */}
        <div className="relative h-48 bg-gradient-to-br from-primary/20 to-secondary/20">
          {shop.image_url ? (
            <img
              src={shop.image_url}
              alt={shop.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Scissors className="h-12 w-12 text-primary/30" />
            </div>
          )}
          {shop.queue_enabled && (
            <Badge className="absolute right-3 top-3 bg-secondary text-secondary-foreground">
              <Users className="mr-1 h-3 w-3" />
              Queue Open
            </Badge>
          )}
        </div>

        <CardContent className="p-5">
          <h3 className="font-semibold group-hover:text-primary transition-colors">
            {shop.name}
          </h3>
          <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {shop.address}, {shop.city}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm font-medium">
              {minPrice !== null ? `From ${formatPrice(minPrice)}` : "No services yet"}
            </span>
            <span className="flex items-center gap-1 text-sm text-primary font-medium group-hover:gap-2 transition-all">
              Book Now
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
