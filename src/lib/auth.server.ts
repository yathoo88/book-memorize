import { getServerSession } from "next-auth/next";
import { authConfig } from "./auth";
import type { Session } from "next-auth";

export async function auth(): Promise<Session | null> {
  const session = await getServerSession(authConfig);
  return session as Session | null;
}
