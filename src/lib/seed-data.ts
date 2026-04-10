import type { Session } from "@/types";

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

function makeSession(
  daysBack: number,
  hour: number,
  minute: number,
  durationMinutes: number,
  plannedTask: string,
  completedTask: string,
  category: string
): Session {
  const date = daysAgo(daysBack);
  const start = new Date(`${date}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  return {
    id: crypto.randomUUID(),
    plannedTask,
    completedTask,
    category,
    durationMinutes,
    startedAt: start.toISOString(),
    completedAt: end.toISOString(),
    date,
  };
}

export function generateSeedData(): Session[] {
  return [
    // Today
    makeSession(0, 9, 0, 25, "Build timer component", "Finished timer display with SVG ring", "Coding"),
    makeSession(0, 9, 30, 25, "Write unit tests for timer", "Added 5 test cases, all passing", "Coding"),
    makeSession(0, 10, 15, 25, "Read Clean Code chapter 4", "Read about comments and formatting", "Reading"),
    makeSession(0, 14, 0, 25, "Design dashboard layout", "Created wireframe for analytics page", "Design"),

    // Yesterday
    makeSession(1, 8, 0, 25, "Morning journal and planning", "Planned sprint tasks for the week", "Planning"),
    makeSession(1, 8, 45, 25, "Fix login bug #234", "Found root cause - token expiry logic", "Coding"),
    makeSession(1, 9, 30, 25, "Fix login bug #234 continued", "Deployed fix, verified in staging", "Coding"),
    makeSession(1, 11, 0, 25, "Study React Server Components", "Understood streaming and suspense", "Study"),
    makeSession(1, 14, 0, 25, "Code review for PR #89", "Left 12 comments, approved with changes", "Coding"),
    makeSession(1, 15, 0, 25, "Write API documentation", "Documented 3 endpoints with examples", "Writing"),

    // 2 days ago
    makeSession(2, 9, 0, 25, "Refactor database queries", "Optimized 4 slow queries, 3x speedup", "Coding"),
    makeSession(2, 10, 0, 25, "Study TypeScript generics", "Practiced conditional types and infer", "Study"),
    makeSession(2, 11, 0, 25, "Build notification system", "Implemented toast notifications", "Coding"),
    makeSession(2, 14, 30, 25, "Read Designing Data Intensive Apps", "Chapter on replication strategies", "Reading"),

    // 3 days ago
    makeSession(3, 9, 0, 25, "Sprint planning meeting prep", "Prepared backlog items and estimates", "Planning"),
    makeSession(3, 10, 0, 25, "Implement search feature", "Added full-text search with debounce", "Coding"),
    makeSession(3, 10, 45, 25, "Implement search feature cont.", "Added filters and sorting", "Coding"),
    makeSession(3, 15, 0, 25, "Write blog post draft", "Outlined article on state management", "Writing"),

    // 4 days ago
    makeSession(4, 8, 30, 25, "Set up CI/CD pipeline", "Configured GitHub Actions for tests", "Coding"),
    makeSession(4, 9, 30, 25, "Set up CI/CD pipeline cont.", "Added deployment step to staging", "Coding"),
    makeSession(4, 11, 0, 25, "Read about WebSocket patterns", "Studied reconnection and heartbeat", "Reading"),

    // 5 days ago
    makeSession(5, 9, 0, 25, "Design user profile page", "Created Figma mockups for 3 variants", "Design"),
    makeSession(5, 10, 0, 25, "Build user profile API", "Implemented CRUD endpoints", "Coding"),
    makeSession(5, 14, 0, 25, "Study Postgres indexing", "Learned about B-tree vs GIN indexes", "Study"),
    makeSession(5, 15, 0, 25, "Code review backlog", "Reviewed 4 pending PRs", "Coding"),

    // 6 days ago
    makeSession(6, 9, 0, 25, "Morning deep work - auth module", "Implemented JWT refresh token flow", "Coding"),
    makeSession(6, 10, 0, 25, "Auth module continued", "Added role-based access control", "Coding"),
    makeSession(6, 11, 0, 25, "Write technical RFC", "Drafted RFC for caching strategy", "Writing"),

    // 8 days ago (gap - breaks streak)
    makeSession(8, 9, 0, 25, "Bug triage session", "Triaged 15 bugs, prioritized 5", "Planning"),
    makeSession(8, 10, 30, 25, "Fix critical payment bug", "Patched decimal rounding issue", "Coding"),

    // 10 days ago
    makeSession(10, 9, 0, 25, "Onboarding documentation", "Wrote setup guide for new developers", "Writing"),
    makeSession(10, 14, 0, 25, "Study GraphQL subscriptions", "Built real-time chat prototype", "Study"),

    // 14 days ago
    makeSession(14, 9, 0, 25, "Architecture review", "Reviewed microservices boundaries", "Planning"),
    makeSession(14, 10, 0, 25, "Implement caching layer", "Added Redis caching for hot queries", "Coding"),
    makeSession(14, 11, 0, 25, "Implement caching layer cont.", "Added cache invalidation logic", "Coding"),
    makeSession(14, 14, 0, 25, "Read about event sourcing", "Understood CQRS pattern basics", "Reading"),
  ];
}

export function loadSeedData(): void {
  const key = "focusblock_sessions";
  const existing = localStorage.getItem(key);
  const parsed = existing ? JSON.parse(existing) : { state: { sessions: [] }, version: 0 };

  if (parsed.state.sessions.length > 0) return; // Don't overwrite real data

  const sessions = generateSeedData();
  parsed.state.sessions = sessions;
  localStorage.setItem(key, JSON.stringify(parsed));

  // Also seed streak data
  const streakKey = "focusblock_streaks";
  const streakData = {
    state: { currentStreak: 7, longestStreak: 7, lastActiveDate: daysAgo(0) },
    version: 0,
  };
  localStorage.setItem(streakKey, JSON.stringify(streakData));
}
