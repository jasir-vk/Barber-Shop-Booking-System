"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScheduleDayRow } from "./schedule-day-row";
import { upsertScheduleAction } from "../actions/schedule-actions";
import type { BarberSchedule } from "@/types/database";

interface DayState {
  is_available: boolean;
  start_time: string;
  end_time: string;
}

interface ScheduleEditorProps {
  shopId: string;
  barberId: string;
  schedule: BarberSchedule[];
  onSaved: () => void;
}

export function ScheduleEditor({ shopId, barberId, schedule, onSaved }: ScheduleEditorProps) {
  const [saving, setSaving] = useState(false);

  const defaultDay: DayState = { is_available: false, start_time: "09:00", end_time: "17:00" };

  const [days, setDays] = useState<DayState[]>(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const existing = schedule.find((s) => s.day_of_week === i);
      return existing
        ? { is_available: existing.is_available, start_time: existing.start_time, end_time: existing.end_time }
        : { ...defaultDay };
    });
  });

  function updateDay(index: number, update: Partial<DayState>) {
    setDays((prev) => prev.map((d, i) => (i === index ? { ...d, ...update } : d)));
  }

  async function handleSave() {
    setSaving(true);

    const promises = days.map((day, i) =>
      upsertScheduleAction(shopId, barberId, {
        day_of_week: i,
        start_time: day.start_time,
        end_time: day.end_time,
        is_available: day.is_available,
      })
    );

    const results = await Promise.all(promises);
    const failed = results.filter((r) => !r.success);

    if (failed.length === 0) {
      toast.success("Schedule saved");
      onSaved();
    } else {
      toast.error("Some days failed to save");
    }

    setSaving(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Hours</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {days.map((day, i) => (
          <ScheduleDayRow
            key={i}
            dayOfWeek={i}
            isAvailable={day.is_available}
            startTime={day.start_time}
            endTime={day.end_time}
            onToggle={(val) => updateDay(i, { is_available: val })}
            onStartChange={(val) => updateDay(i, { start_time: val })}
            onEndChange={(val) => updateDay(i, { end_time: val })}
          />
        ))}

        <Button onClick={handleSave} disabled={saving} className="mt-4">
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Schedule
        </Button>
      </CardContent>
    </Card>
  );
}
