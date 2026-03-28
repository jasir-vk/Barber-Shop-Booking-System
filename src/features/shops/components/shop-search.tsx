"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface ShopSearchProps {
  onSearch: (query: string) => void;
}

export function ShopSearch({ onSearch }: ShopSearchProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, onSearch]);

  return (
    <div className="flex items-center gap-2 rounded-xl border bg-card p-2 shadow-md">
      <div className="flex flex-1 items-center gap-2 px-3">
        <Search className="h-4 w-4 text-muted-foreground shrink-0" />
        <Input
          placeholder="Search by shop name or city..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="border-0 bg-transparent shadow-none focus-visible:ring-0"
        />
      </div>
      <Button className="shrink-0" onClick={() => onSearch(query)}>
        Search
      </Button>
    </div>
  );
}
