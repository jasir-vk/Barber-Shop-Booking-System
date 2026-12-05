import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StarRating } from "@/components/shared/star-rating";
import { formatRelativeTime } from "@/lib/utils/format";
import type { ReviewWithCustomer } from "@/types/database";

interface ReviewListProps {
  reviews: ReviewWithCustomer[];
  avgRating: number | null;
}

export function ReviewList({ reviews, avgRating }: ReviewListProps) {
  if (reviews.length === 0) return null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Reviews</CardTitle>
        {avgRating != null && (
          <div className="flex items-center gap-2">
            <StarRating rating={avgRating} />
            <span className="text-sm font-medium">
              {avgRating.toFixed(1)} ({reviews.length})
            </span>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {reviews.map((review) => {
          const initials = review.customer.full_name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);

          return (
            <div key={review.id} className="flex gap-3 border-b pb-4 last:border-b-0 last:pb-0">
              <Avatar className="h-9 w-9 shrink-0">
                <AvatarImage src={review.customer.avatar_url || undefined} />
                <AvatarFallback className="text-xs">{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{review.customer.full_name}</span>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {formatRelativeTime(review.created_at)}
                  </span>
                </div>
                <StarRating rating={review.rating} className="mt-1" />
                {review.comment && (
                  <p className="mt-1.5 text-sm text-muted-foreground">{review.comment}</p>
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
