import { MapPin, Phone, Scissors } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Shop } from "@/types/database";

interface ShopHeaderProps {
  shop: Shop;
}

export function ShopHeader({ shop }: ShopHeaderProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl">
      {/* Cover image */}
      <div className="h-56 bg-gradient-to-br from-primary/20 via-primary/10 to-secondary/20 md:h-72">
        {shop.image_url ? (
          <img
            src={shop.image_url}
            alt={shop.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Scissors className="h-20 w-20 text-primary/20" />
          </div>
        )}
      </div>

      {/* Info overlay */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white md:text-3xl">
              {shop.name}
            </h1>
            <div className="mt-2 flex items-center gap-4 text-sm text-white/80">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {shop.address}, {shop.city}
              </span>
              {shop.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" />
                  {shop.phone}
                </span>
              )}
            </div>
          </div>
          {shop.queue_enabled && (
            <Badge className="bg-secondary text-secondary-foreground">
              Queue Open
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
