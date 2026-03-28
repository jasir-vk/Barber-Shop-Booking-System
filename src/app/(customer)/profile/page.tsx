import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Profile",
};

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <PageHeader
        title="Profile"
        description="Manage your account settings"
      />
      <div className="mt-8">
        <p className="text-muted-foreground">Profile settings coming soon.</p>
      </div>
    </div>
  );
}
