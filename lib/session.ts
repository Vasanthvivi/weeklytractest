import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { queryOne } from "./db";

export interface Session {
  userId: string;
  name: string;
  email: string;
}

type UserRow = { id: string; name: string; email: string };

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get("user_id")?.value;
  if (!userId) return null;

  const user = await queryOne<UserRow>(
    "SELECT id, name, email FROM users WHERE id = ?",
    [userId]
  );

  if (!user) return null;
  return { userId: user.id, name: user.name, email: user.email };
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export async function setSession(userId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set("user_id", userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("user_id");
}
