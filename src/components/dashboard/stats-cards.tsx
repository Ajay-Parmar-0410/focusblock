"use client";

import { useSessionStore } from "@/stores/session-store";
import { getAverageDailyFocus, getMostProductiveHour } from "@/lib/analytics";
import { formatHour } from "@/lib/date-utils";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Target, TrendingUp, Calendar } from "lucide-react";

export function StatsCards() {
  const sessions = useSessionStore((s) => s.sessions);
  const avgDaily = getAverageDailyFocus(sessions, 30);
  const productiveHour = getMostProductiveHour(sessions);
  const totalSessions = sessions.length;
  const totalMinutes = sessions.reduce((s, x) => s + x.durationMinutes, 0);

  const stats = [
    {
      label: "Avg Daily",
      value: `${Math.floor(avgDaily / 60)}h ${avgDaily % 60}m`,
      icon: TrendingUp,
    },
    {
      label: "Total Sessions",
      value: totalSessions.toString(),
      icon: Target,
    },
    {
      label: "Total Focus",
      value: `${Math.floor(totalMinutes / 60)}h`,
      icon: Clock,
    },
    {
      label: "Best Hour",
      value: productiveHour !== null ? formatHour(productiveHour) : "—",
      icon: Calendar,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map(({ label, value, icon: Icon }) => (
        <Card key={label}>
          <CardContent className="flex items-center gap-3 p-4">
            <Icon className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-lg font-bold">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
