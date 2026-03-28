"use client";

import { ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SwapRequestButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function SwapRequestButton({ onClick, disabled }: SwapRequestButtonProps) {
  return (
    <Button variant="ghost" size="sm" onClick={onClick} disabled={disabled} className="gap-1 text-xs">
      <ArrowRightLeft className="h-3 w-3" />
      Swap
    </Button>
  );
}
