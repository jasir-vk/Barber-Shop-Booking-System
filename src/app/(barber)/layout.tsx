import { BarberSidebar } from "@/components/layout/barber-sidebar";
import { BarberHeader } from "@/components/layout/barber-header";

export default function BarberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <BarberSidebar />
      <div className="flex flex-1 flex-col">
        <BarberHeader />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
