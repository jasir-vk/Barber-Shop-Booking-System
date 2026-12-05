"use client";

import { useState } from "react";
import { toast } from "sonner";
import { UserPlus, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ListSkeleton } from "@/components/shared/loading-skeleton";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useShopBarbers } from "@/features/shops/hooks/use-shop-barbers";
import { inviteBarberAction, removeBarberAction } from "@/features/shops/actions/shop-barber-actions";

interface BarberManagementProps {
  shopId: string;
}

export function BarberManagement({ shopId }: BarberManagementProps) {
  const { shopBarbers, loading, refetch } = useShopBarbers(shopId);
  const [email, setEmail] = useState("");
  const [inviting, setInviting] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  async function handleInvite() {
    if (!email.trim()) return;
    setInviting(true);
    const result = await inviteBarberAction(shopId, email.trim());
    setInviting(false);

    if (result.success) {
      toast.success(result.data.message);
      setEmail("");
      refetch();
    } else {
      toast.error(result.error);
    }
  }

  async function handleRemove() {
    if (!removeId) return;
    setRemoving(true);
    const result = await removeBarberAction(removeId);
    setRemoving(false);
    setRemoveId(null);

    if (result.success) {
      toast.success(result.data.message);
      refetch();
    } else {
      toast.error(result.error);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Barbers</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            type="email"
            placeholder="barber@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleInvite()}
          />
          <Button onClick={handleInvite} disabled={inviting || !email.trim()} className="gap-2 shrink-0">
            <UserPlus className="h-4 w-4" />
            Add
          </Button>
        </div>
        <p className="text-xs text-muted-foreground -mt-2">
          They must already have a BarberBook account with this email.
        </p>

        {loading ? (
          <ListSkeleton items={2} />
        ) : (
          <div className="space-y-2">
            {shopBarbers.map((sb) => {
              const initials = sb.barber.full_name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2);

              return (
                <div key={sb.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={sb.barber.avatar_url || undefined} />
                      <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <span className="text-sm font-medium">{sb.barber.full_name}</span>
                      {sb.role === "owner" && (
                        <Badge variant="outline" className="ml-2 text-xs">Owner</Badge>
                      )}
                    </div>
                  </div>
                  {sb.role !== "owner" && (
                    <Button variant="ghost" size="icon" onClick={() => setRemoveId(sb.id)}>
                      <X className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={!!removeId}
        onOpenChange={() => setRemoveId(null)}
        title="Remove Barber"
        description="This barber will no longer be shown for bookings at this shop."
        confirmLabel="Remove"
        variant="destructive"
        onConfirm={handleRemove}
        loading={removing}
      />
    </Card>
  );
}
