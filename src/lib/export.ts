import type { Session } from "@/types";

export function exportAsJSON(sessions: Session[]): string {
  return JSON.stringify(sessions, null, 2);
}

export function exportAsCSV(sessions: Session[]): string {
  const headers = [
    "Date",
    "Start Time",
    "End Time",
    "Duration (min)",
    "Planned Task",
    "Completed Task",
    "Category",
  ];

  const rows = sessions.map((s) => [
    s.date,
    s.startedAt,
    s.completedAt,
    String(s.durationMinutes),
    escapeCsvField(s.plannedTask),
    escapeCsvField(s.completedTask),
    escapeCsvField(s.category),
  ]);

  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

function escapeCsvField(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function downloadFile(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
