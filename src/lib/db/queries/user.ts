import { eq } from "drizzle-orm";
import { db, User } from "..";
import { users } from "../schema";

export async function createUser(name: string) {
  const [result] = await db.insert(users).values({ name }).returning();
  return result;
}

export async function getUser(name: string) {
  const [result] = await db.select().from(users).where(eq(users.name, name));
  return result as User;
}

export async function getUsers() {
  return await db.select().from(users);
}

export async function resetUsers() {
  const [result] = await db.delete(users);
  return result;
}

export async function getName(userId: string) {
  const [result] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, userId));
  return result.name;
}
