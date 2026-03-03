import { and, eq, sql } from "drizzle-orm";
import { db } from "..";
import { feedFollows, feeds, users } from "../schema";

export async function addFeed(name: string, url: string, userId: string) {
  const [result] = await db
    .insert(feeds)
    .values({ name, url, user_id: userId })
    .returning();

  await createFeedFollow(userId, url);

  return result;
}

export async function getFeeds() {
  return await db.select().from(feeds);
}

export async function getNextFeedToFetch() {
  const [result] = await db
    .select()
    .from(feeds)
    .orderBy(sql`${feeds.last_fetched_at} ASC NULLS FIRST`)
    .limit(1);

  return result;
}

export async function createFeedFollow(userId: string, url: string) {
  const [feed] = await db.select().from(feeds).where(eq(feeds.url, url));
  await db
    .insert(feedFollows)
    .values({ feed_id: feed.id, user_id: userId })
    .returning();

  return feed;
}

export async function feedUnfollow(userId: string, url: string) {
  const [feed] = await db.select().from(feeds).where(eq(feeds.url, url));
  await db
    .delete(feedFollows)
    .where(
      and(eq(feedFollows.feed_id, feed.id), eq(feedFollows.user_id, userId)),
    )
    .returning();

  return feed;
}

export async function getFeedFollowsForUser(userId: string) {
  const userFeeds = await db
    .select()
    .from(feedFollows)
    .innerJoin(users, eq(feedFollows.user_id, users.id))
    .innerJoin(feeds, eq(feedFollows.feed_id, feeds.id))
    .where(eq(users.id, userId));

  return userFeeds;
}

export async function markFeedFetched(feedId: string) {
  const now = new Date();
  const [result] = await db
    .update(feeds)
    .set({ updated_at: now, last_fetched_at: now })
    .where(eq(feeds.id, feedId))
    .returning();

  return result;
}
