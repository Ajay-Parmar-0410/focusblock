"use client";

import { useSessionStore } from "@/stores/session-store";
import { getCategoryBreakdown } from "@/lib/analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const COLORS = [
  "hsl(217, 91%, 60%)",
  "hsl(142, 71%, 45%)",
  "hsl(30, 80%, 55%)",
  "hsl(280, 65%, 60%)",
  "hsl(340, 75%, 55%)",
  "hsl(200, 70%, 50%)",
  "hsl(60, 70%, 50%)",
];

export function CategoryBreakdown() {
  const sessions = useSessionStore((s) => s.sessions);
  const categories = getCategoryBreakdown(sessions);

  if (categories.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No sessions yet</p>
        </CardContent>
      </Card>
    );
  }

  const totalMinutes = categories.reduce((s, c) => s + c.minutes, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Categories</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {categories.map((cat, i) => {
          const pct = Math.round((cat.minutes / totalMinutes) * 100);
          return (
            <div key={cat.category} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>{cat.category}</span>
                <span className="text-muted-foreground">
                  {Math.floor(cat.minutes / 60)}h {cat.minutes % 60}m ({pct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: COLORS[i % COLORS.length],
                  }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
