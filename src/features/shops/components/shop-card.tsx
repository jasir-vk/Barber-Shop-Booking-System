"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Scissors, Users, ArrowRight, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/utils/format";
import { useUser } from "@/features/auth/hooks/use-user";
import { isShopOpen } from "@/lib/utils/schedule";
import { cn } from "@/lib/utils";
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
  const openStatus = shop.schedules ? isShopOpen(shop.schedules) : null;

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
      <Card className="group overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:ring-primary/40">
        {/* Image */}
        <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20">
          {shop.image_url ? (
            <img
              src={shop.image_url}
              alt={shop.name}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Scissors className="h-12 w-12 text-primary/30 transition-transform duration-500 group-hover:scale-110" />
            </div>
          )}
          {/* Gradient overlay that fades in on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
            {shop.queue_enabled && (
              <Badge className="bg-secondary text-secondary-foreground">
                <Users className="mr-1 h-3 w-3" />
                Queue Open
              </Badge>
            )}
            {openStatus && (
              <Badge
                variant="outline"
                title={
                  openStatus.todaySchedule
                    ? `Today: ${openStatus.todaySchedule.start_time.slice(0, 5)} - ${openStatus.todaySchedule.end_time.slice(0, 5)}`
                    : undefined
                }
                className={cn(
                  "border-none bg-background/90 backdrop-blur-sm",
                  openStatus.isOpen ? "text-success" : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "mr-1.5 h-1.5 w-1.5 rounded-full",
                    openStatus.isOpen ? "bg-success animate-pulse-slow" : "bg-muted-foreground"
                  )}
                />
                {openStatus.label}
              </Badge>
            )}
          </div>
        </div>

        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold group-hover:text-primary transition-colors">
              {shop.name}
            </h3>
            {shop.avgRating != null && (
              <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                {shop.avgRating.toFixed(1)}
                <span className="text-muted-foreground/70">({shop.reviewCount})</span>
              </span>
            )}
          </div>
          <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {shop.address}, {shop.city}
            </span>
          </div>
          {/* Barber avatar */}
          {shop.owner && (
            <>
              <Separator className="my-3" />
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={shop.owner.avatar_url || undefined} />
                  <AvatarFallback className="text-[10px]">
                    {shop.owner.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs text-muted-foreground">{shop.owner.full_name}</span>
              </div>
            </>
          )}

          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm font-medium">
              {minPrice !== null ? `From ${formatPrice(minPrice)}` : "No services yet"}
            </span>
            <span className="flex items-center gap-1 text-sm text-primary font-medium group-hover:gap-2 transition-all">
              Book Now
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
