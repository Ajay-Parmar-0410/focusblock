"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useSessionStore } from "@/stores/session-store";
import {
  getDailyFocusMinutes,
  getWeeklyFocusMinutes,
  getMonthlyFocusMinutes,
} from "@/lib/analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Period = "daily" | "weekly" | "monthly";

export function FocusChart() {
  const [period, setPeriod] = useState<Period>("daily");
  const sessions = useSessionStore((s) => s.sessions);

  const data =
    period === "daily"
      ? getDailyFocusMinutes(sessions, 7).map((d) => ({
          ...d,
          label: d.date.slice(5),
        }))
      : period === "weekly"
        ? getWeeklyFocusMinutes(sessions, 8).map((d) => ({
            ...d,
            label: d.date,
          }))
        : getMonthlyFocusMinutes(sessions, 6).map((d) => ({
            ...d,
            label: d.date,
          }));

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base">Focus Time</CardTitle>
        <Tabs
          value={period}
          onValueChange={(v) => setPeriod(v as Period)}
        >
          <TabsList className="h-8">
            <TabsTrigger value="daily" className="text-xs px-2">
              7D
            </TabsTrigger>
            <TabsTrigger value="weekly" className="text-xs px-2">
              8W
            </TabsTrigger>
            <TabsTrigger value="monthly" className="text-xs px-2">
              6M
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}m`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const mins = payload[0].value as number;
                  return (
                    <div className="rounded-lg border bg-popover p-2 text-sm text-popover-foreground shadow-md">
                      {Math.floor(mins / 60)}h {mins % 60}m
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="minutes"
                fill="hsl(217, 91%, 60%)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
