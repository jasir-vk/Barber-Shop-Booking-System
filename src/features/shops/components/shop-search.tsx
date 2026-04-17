"use client";

import { useState, useEffect } from "react";
import { Search, MapPin, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ShopSearchProps {
  onSearch: (query: string) => void;
  onCityChange: (city: string) => void;
  cities: string[];
}

export function ShopSearch({ onSearch, onCityChange, cities }: ShopSearchProps) {
  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, onSearch]);

  function handleCitySelect(city: string) {
    const newCity = selectedCity === city ? "" : city;
    setSelectedCity(newCity);
    onCityChange(newCity);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 rounded-xl border bg-card p-2 shadow-md">
        <div className="flex flex-1 items-center gap-2 px-3">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <Input
            placeholder="Search shops, services, or city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="border-0 bg-transparent shadow-none focus-visible:ring-0"
          />
        </div>
        <Button className="shrink-0" onClick={() => onSearch(query)}>
          Search
        </Button>
      </div>

      {/* City filter chips */}
      {cities.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          {cities.map((city) => (
            <Badge
              key={city}
              variant={selectedCity === city ? "default" : "outline"}
              className="cursor-pointer transition-colors"
              onClick={() => handleCitySelect(city)}
            >
              {city}
              {selectedCity === city && <X className="ml-1 h-3 w-3" />}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
