"use client";

import { Header } from "@/components/layout/header";
import { GoalProgress } from "@/components/dashboard/goal-progress";
import { StreakDisplay } from "@/components/dashboard/streak-display";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { FocusChart } from "@/components/dashboard/focus-chart";
import { CategoryBreakdown } from "@/components/dashboard/category-breakdown";

export default function DashboardPage() {
  return (
    <>
      <Header />
      <div className="mx-auto max-w-2xl px-4 py-6 space-y-4">
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <GoalProgress />
        <StreakDisplay />
        <FocusChart />
        <StatsCards />
        <CategoryBreakdown />
      </div>
    </>
  );
}
