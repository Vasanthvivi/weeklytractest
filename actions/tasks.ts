"use server";

import { revalidatePath } from "next/cache";
import { v4 as uuidv4 } from "uuid";
import { queryOne, execute } from "@/lib/db";
import { requireSession } from "@/lib/session";

export type ActionResult = { error: string } | null;

export async function addTask(formData: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const description = (formData.get("description") as string)?.trim();
  const status = formData.get("status") as string;
  const week_start = formData.get("week_start") as string;
  const team_id = formData.get("team_id") as string;

  if (!description) return { error: "Description is required" };
  if (!status || !week_start || !team_id) return { error: "Missing fields" };

  // Verify user belongs to this team
  const membership = await queryOne<{ id: string }>(
    "SELECT id FROM team_members WHERE team_id = ? AND user_id = ?",
    [team_id, session.userId]
  );
  if (!membership) return { error: "You are not a member of this team" };

  await execute(
    `INSERT INTO tasks (id, user_id, team_id, week_start, description, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [uuidv4(), session.userId, team_id, week_start, description, status]
  );

  revalidatePath("/log");
  return null;
}

export async function deleteTask(taskId: string): Promise<void> {
  const session = await requireSession();
  // Security: only delete if the task belongs to the current user
  await execute("DELETE FROM tasks WHERE id = ? AND user_id = ?", [
    taskId,
    session.userId,
  ]);
  revalidatePath("/log");
}
