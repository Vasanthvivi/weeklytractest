import { requireSession } from "@/lib/session";
import {
  getWeekStart,
  formatWeekLabel,
  getPrevWeek,
  getNextWeek,
} from "@/lib/utils";
import { queryOne, queryAll } from "@/lib/db";
import Link from "next/link";

const STATUS_ORDER = ["done", "in_progress", "planned", "blocker"] as const;

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; taskBg: string; taskText: string }
> = {
  done: {
    label: "✅ Done",
    bg: "bg-green-50",
    taskBg: "bg-white",
    taskText: "text-gray-700",
  },
  in_progress: {
    label: "🔄 In Progress",
    bg: "bg-blue-50",
    taskBg: "bg-white",
    taskText: "text-gray-700",
  },
  planned: {
    label: "📅 Planned",
    bg: "bg-yellow-50",
    taskBg: "bg-white",
    taskText: "text-gray-700",
  },
  blocker: {
    label: "🚫 Blockers",
    bg: "bg-red-50",
    taskBg: "bg-red-100",
    taskText: "text-red-800",
  },
};

type Member = { id: string; name: string; role: string };
type Task = {
  id: string;
  user_id: string;
  description: string;
  status: string;
};
type Membership = {
  team_id: string;
  role: string;
  team_name: string;
  invite_code: string;
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const session = await requireSession();
  const params = await searchParams;
  const currentWeek = getWeekStart();
  const weekStart = params.week ?? currentWeek;
  const isCurrentWeek = weekStart === currentWeek;

  const membership = await queryOne<Membership>(
    `SELECT tm.team_id, tm.role, t.name AS team_name, t.invite_code
     FROM team_members tm
     JOIN teams t ON t.id = tm.team_id
     WHERE tm.user_id = ?
     LIMIT 1`,
    [session.userId]
  );

  if (!membership) {
    return (
      <div className="text-center py-20">
        <div className="text-5xl mb-4">👋</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome, {session.name}!
        </h1>
        <p className="text-gray-500 mb-6">
          You&apos;re not part of any team yet.
        </p>
        <Link
          href="/team"
          className="inline-block bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Create or Join a Team →
        </Link>
      </div>
    );
  }

  const members = await queryAll<Member>(
    `SELECT u.id, u.name, tm.role
     FROM team_members tm
     JOIN users u ON u.id = tm.user_id
     WHERE tm.team_id = ?
     ORDER BY tm.role ASC, u.name ASC`,
    [membership.team_id]
  );

  const tasks = await queryAll<Task>(
    `SELECT id, user_id, description, status FROM tasks
     WHERE team_id = ? AND week_start = ?
     ORDER BY created_at ASC`,
    [membership.team_id, weekStart]
  );

  const prevWeek = getPrevWeek(weekStart);
  const nextWeek = getNextWeek(weekStart);

  const membersWithTasks = new Set(tasks.map((t) => t.user_id));
  const notSubmittedCount = members.filter(
    (m) => !membersWithTasks.has(m.id)
  ).length;
  const totalBlockers = tasks.filter((t) => t.status === "blocker").length;

  return (
    <div>
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team Dashboard</h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <span className="text-sm font-medium text-gray-700">
              {membership.team_name}
            </span>
            <span className="text-gray-300">·</span>
            <span className="text-sm text-gray-500">
              {members.length} member{members.length !== 1 ? "s" : ""}
            </span>
            {notSubmittedCount > 0 && (
              <>
                <span className="text-gray-300">·</span>
                <span className="text-sm font-medium text-orange-600">
                  ⚠️ {notSubmittedCount} not submitted
                </span>
              </>
            )}
            {totalBlockers > 0 && (
              <>
                <span className="text-gray-300">·</span>
                <span className="text-sm font-medium text-red-600">
                  🚫 {totalBlockers} blocker{totalBlockers !== 1 ? "s" : ""}
                </span>
              </>
            )}
            {notSubmittedCount === 0 && totalBlockers === 0 && tasks.length > 0 && (
              <>
                <span className="text-gray-300">·</span>
                <span className="text-sm font-medium text-green-600">
                  ✅ All submitted
                </span>
              </>
            )}
          </div>
        </div>

        {/* Week navigator */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/dashboard?week=${prevWeek}`}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            ← Prev
          </Link>
          <span className="text-sm font-medium text-gray-700 whitespace-nowrap px-1">
            {formatWeekLabel(weekStart)}
          </span>
          {!isCurrentWeek ? (
            <Link
              href={`/dashboard?week=${nextWeek}`}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Next →
            </Link>
          ) : (
            <span className="px-3 py-1.5 border border-gray-100 rounded-lg text-sm text-gray-300 cursor-not-allowed select-none">
              Next →
            </span>
          )}
        </div>
      </div>

      {/* ── Empty state ── */}
      {tasks.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center mb-4">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-gray-500 text-sm">
            {isCurrentWeek
              ? "No updates submitted yet this week."
              : "No updates were submitted for this week."}
          </p>
          {isCurrentWeek && (
            <Link
              href="/log"
              className="inline-block mt-4 text-blue-600 hover:underline text-sm"
            >
              Submit your update →
            </Link>
          )}
        </div>
      )}

      {/* ── Member cards ── */}
      <div className="space-y-4">
        {members.map((member) => {
          const memberTasks = tasks.filter((t) => t.user_id === member.id);
          const hasSubmitted = memberTasks.length > 0;
          const isMe = member.id === session.userId;
          const blockers = memberTasks.filter((t) => t.status === "blocker");
          const hasBlockers = blockers.length > 0;

          return (
            <div
              key={member.id}
              className={`bg-white rounded-xl border shadow-sm transition-all ${
                hasBlockers
                  ? "border-red-300 ring-1 ring-red-100"
                  : "border-gray-200"
              }`}
            >
              {/* Member header */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 ${
                    hasBlockers
                      ? "bg-gradient-to-br from-red-400 to-orange-500"
                      : "bg-gradient-to-br from-blue-400 to-purple-500"
                  }`}
                >
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex items-center gap-2 flex-wrap flex-1 min-w-0">
                  <span className="font-semibold text-gray-900">
                    {member.name}
                  </span>
                  {member.role === "lead" && (
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                      Lead
                    </span>
                  )}
                  {isMe && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                      You
                    </span>
                  )}
                  {hasBlockers && (
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                      🚫 {blockers.length} blocker
                      {blockers.length !== 1 ? "s" : ""}
                    </span>
                  )}
                </div>
                {hasSubmitted ? (
                  <span className="ml-auto text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full shrink-0">
                    ✓ Submitted
                  </span>
                ) : (
                  <span className="ml-auto text-xs bg-orange-50 text-orange-600 border border-orange-200 px-2 py-0.5 rounded-full shrink-0">
                    ⚠ No updates
                  </span>
                )}
              </div>

              {/* Task content */}
              <div className="px-5 py-4">
                {hasSubmitted ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                    {STATUS_ORDER.map((status) => {
                      const statusTasks = memberTasks.filter(
                        (t) => t.status === status
                      );
                      const { label, bg, taskBg, taskText } =
                        STATUS_CONFIG[status];
                      return (
                        <div key={status} className={`rounded-lg p-3 ${bg}`}>
                          <p className="text-xs font-semibold text-gray-500 mb-2">
                            {label}
                          </p>
                          {statusTasks.length === 0 ? (
                            <p className="text-xs text-gray-300 italic">—</p>
                          ) : (
                            <ul className="space-y-1.5">
                              {statusTasks.map((t) => (
                                <li
                                  key={t.id}
                                  className={`text-xs rounded-md px-2.5 py-1.5 leading-snug ${taskBg} ${taskText} ${
                                    status === "blocker"
                                      ? "font-medium border border-red-200"
                                      : "border border-transparent"
                                  }`}
                                >
                                  {status === "blocker" && (
                                    <span className="mr-1">⚠️</span>
                                  )}
                                  {t.description}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="h-14 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg">
                    <p className="text-sm text-gray-400">
                      {isMe ? (
                        <>
                          No log for this week —{" "}
                          <Link
                            href="/log"
                            className="text-blue-500 hover:underline"
                          >
                            add your update →
                          </Link>
                        </>
                      ) : (
                        "Waiting for their update…"
                      )}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
