import type { Metadata } from "next";
import { Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export const metadata: Metadata = {
  title: "Live Queue",
};

export default function QueueManagePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Live Queue"
        description="Manage walk-in customers"
        action={
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Walk-in
          </Button>
        }
      />
      <EmptyState
        icon={<Users className="h-16 w-16" />}
        title="Queue is empty"
        description="No one is waiting. Add walk-in customers as they arrive."
      />
    </div>
  );
}
