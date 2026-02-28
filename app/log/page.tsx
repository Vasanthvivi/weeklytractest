import { requireSession } from "@/lib/session";
import {
  getWeekStart,
  formatWeekLabel,
  getPrevWeek,
  getNextWeek,
} from "@/lib/utils";
import { queryOne, queryAll } from "@/lib/db";
import { deleteTask } from "@/actions/tasks";
import { AddTaskForm } from "./AddTaskForm";
import Link from "next/link";

const STATUSES = [
  {
    key: "done",
    label: "✅ Done",
    bg: "bg-green-50",
    border: "border-green-200",
    badge: "bg-green-100 text-green-700",
  },
  {
    key: "in_progress",
    label: "🔄 In Progress",
    bg: "bg-blue-50",
    border: "border-blue-200",
    badge: "bg-blue-100 text-blue-700",
  },
  {
    key: "planned",
    label: "📅 Planned",
    bg: "bg-yellow-50",
    border: "border-yellow-200",
    badge: "bg-yellow-100 text-yellow-700",
  },
  {
    key: "blocker",
    label: "🚫 Blockers",
    bg: "bg-red-50",
    border: "border-red-200",
    badge: "bg-red-100 text-red-700",
  },
];

type Task = { id: string; description: string; status: string };
type Membership = {
  team_id: string;
  role: string;
  team_name: string;
  invite_code: string;
};

export default async function LogPage({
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
        <div className="text-5xl mb-4">👥</div>
        <h1 className="text-xl font-bold text-gray-900 mb-2">No team yet</h1>
        <p className="text-gray-500 mb-6">
          Join or create a team to start logging.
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

  const tasks = await queryAll<Task>(
    `SELECT id, description, status FROM tasks
     WHERE user_id = ? AND team_id = ? AND week_start = ?
     ORDER BY created_at ASC`,
    [session.userId, membership.team_id, weekStart]
  );

  const prevWeek = getPrevWeek(weekStart);
  const nextWeek = getNextWeek(weekStart);
  const totalTasks = tasks.length;

  return (
    <div>
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Weekly Log</h1>
          <p className="text-sm text-gray-500 mt-1 flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-gray-700">
              {membership.team_name}
            </span>
            {membership.role === "lead" && (
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                Lead
              </span>
            )}
            <span className="text-gray-300">·</span>
            <span>
              Invite:{" "}
              <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-xs text-gray-700">
                {membership.invite_code}
              </code>
            </span>
            <span className="text-gray-300">·</span>
            <span>
              {totalTasks} task{totalTasks !== 1 ? "s" : ""} this week
            </span>
          </p>
        </div>

        {/* Week navigator */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/log?week=${prevWeek}`}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            ← Prev
          </Link>
          <span className="text-sm font-medium text-gray-700 whitespace-nowrap px-1">
            {formatWeekLabel(weekStart)}
          </span>
          {!isCurrentWeek ? (
            <Link
              href={`/log?week=${nextWeek}`}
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

      {/* ── Current week hint ── */}
      {isCurrentWeek && (
        <div className="mb-5 flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg px-4 py-2.5 text-sm text-blue-700">
          <span className="text-base">📌</span>
          <span>
            <strong>Current week</strong> — type a task in any bucket and press{" "}
            <kbd className="bg-blue-100 border border-blue-200 rounded px-1.5 py-0.5 text-xs font-mono">
              Enter
            </kbd>{" "}
            to add it instantly.
          </span>
        </div>
      )}

      {/* ── 4-bucket grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {STATUSES.map(({ key, label, bg, border, badge }) => {
          const bucketTasks = tasks.filter((t) => t.status === key);

          return (
            <div
              key={key}
              className={`rounded-xl border ${border} ${bg} p-4 flex flex-col`}
              style={{ minHeight: "280px" }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-gray-700">
                  {label}
                </span>
                {bucketTasks.length > 0 && (
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${badge}`}
                  >
                    {bucketTasks.length}
                  </span>
                )}
              </div>

              <ul className="space-y-2 flex-1 mb-3">
                {bucketTasks.length === 0 && (
                  <li className="text-xs text-gray-400 italic py-4 text-center">
                    Nothing here yet
                  </li>
                )}
                {bucketTasks.map((task) => {
                  const deleteWithId = deleteTask.bind(null, task.id);
                  return (
                    <li
                      key={task.id}
                      className="group flex items-start gap-2 bg-white rounded-lg px-3 py-2 shadow-sm border border-transparent hover:border-gray-200 transition-all"
                    >
                      <span className="text-sm text-gray-800 flex-1 leading-snug break-words min-w-0">
                        {task.description}
                      </span>
                      <form action={deleteWithId}>
                        <button
                          type="submit"
                          title="Remove"
                          className="text-gray-300 hover:text-red-500 transition-colors text-xs mt-0.5 shrink-0 opacity-0 group-hover:opacity-100"
                        >
                          ✕
                        </button>
                      </form>
                    </li>
                  );
                })}
              </ul>

              {isCurrentWeek ? (
                <AddTaskForm
                  status={key}
                  weekStart={weekStart}
                  teamId={membership.team_id}
                />
              ) : (
                <div className="border-t border-dashed border-gray-300 pt-2 mt-auto">
                  <p className="text-xs text-gray-400 italic text-center">
                    Past week — read only
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
