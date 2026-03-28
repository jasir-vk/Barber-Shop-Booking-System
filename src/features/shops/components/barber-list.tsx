import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Profile } from "@/types/database";

interface BarberListProps {
  barbers: Profile[];
}

export function BarberList({ barbers }: BarberListProps) {
  if (barbers.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Barbers</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-4">
          {barbers.map((barber) => {
            const initials = barber.full_name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);

            return (
              <div key={barber.id} className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={barber.avatar_url || undefined} />
                  <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{barber.full_name}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
