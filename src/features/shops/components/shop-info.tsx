import { MapPin, Phone, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Shop } from "@/types/database";

interface ShopInfoProps {
  shop: Shop;
}

export function ShopInfo({ shop }: ShopInfoProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Shop Info</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-start gap-3 text-sm">
          <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
          <span>{shop.address}, {shop.city}</span>
        </div>
        {shop.phone && (
          <div className="flex items-center gap-3 text-sm">
            <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
            <span>{shop.phone}</span>
          </div>
        )}
        {shop.description && (
          <p className="text-sm text-muted-foreground pt-2 border-t">
            {shop.description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
