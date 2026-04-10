"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { SessionTable } from "@/components/history/session-table";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function HistoryPage() {
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  return (
    <>
      <Header />
      <div className="mx-auto max-w-2xl px-4 py-6 space-y-4">
        <h2 className="text-2xl font-bold">History</h2>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search sessions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Date range */}
        <div className="flex gap-2">
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="flex-1"
          />
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="flex-1"
          />
        </div>

        <SessionTable
          searchQuery={search}
          startDate={startDate}
          endDate={endDate}
        />
      </div>
    </>
  );
}
