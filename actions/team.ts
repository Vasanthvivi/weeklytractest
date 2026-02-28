"use server";

import { redirect } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { queryOne, execute } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { generateInviteCode } from "@/lib/utils";

export type ActionResult = { error: string } | null;

export async function createTeam(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireSession();
  const name = (formData.get("name") as string)?.trim();

  if (!name) {
    return { error: "Team name is required" };
  }

  // Check user isn't already a lead
  const existingLead = await queryOne<{ id: string }>(
    "SELECT id FROM team_members WHERE user_id = ? AND role = 'lead'",
    [session.userId]
  );
  if (existingLead) {
    return { error: "You are already a lead of another team" };
  }

  const teamId = uuidv4();
  const invite_code = generateInviteCode();

  await execute(
    "INSERT INTO teams (id, name, invite_code, created_by) VALUES (?, ?, ?, ?)",
    [teamId, name, invite_code, session.userId]
  );
  await execute(
    "INSERT INTO team_members (id, team_id, user_id, role) VALUES (?, ?, ?, ?)",
    [uuidv4(), teamId, session.userId, "lead"]
  );

  redirect("/dashboard");
}

export async function joinTeam(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireSession();
  const invite_code = (formData.get("invite_code") as string)
    ?.trim()
    .toUpperCase();

  if (!invite_code) {
    return { error: "Invite code is required" };
  }

  const team = await queryOne<{ id: string; name: string }>(
    "SELECT id, name FROM teams WHERE invite_code = ?",
    [invite_code]
  );
  if (!team) {
    return { error: "Invalid invite code — double-check and try again" };
  }

  const existing = await queryOne<{ id: string }>(
    "SELECT id FROM team_members WHERE team_id = ? AND user_id = ?",
    [team.id, session.userId]
  );
  if (existing) {
    return { error: "You are already a member of this team" };
  }

  await execute(
    "INSERT INTO team_members (id, team_id, user_id, role) VALUES (?, ?, ?, ?)",
    [uuidv4(), team.id, session.userId, "member"]
  );

  redirect("/log");
}
