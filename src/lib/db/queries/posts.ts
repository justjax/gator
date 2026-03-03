import { desc, eq } from "drizzle-orm";
import { db } from "..";
import { feedFollows, feeds, posts } from "../schema";

export async function createPost(
  feedId: string,
  title: string,
  url: string,
  pubDate: string,
  description?: string,
) {
  const [result] = await db
    .insert(posts)
    .values({ feed_id: feedId, title, url, description })
    .returning();
  return result;
}

export async function getPostsForUsers(userId: string, limit: number) {
  const result = await db
    .select({
      id: posts.id,
      createdAt: posts.created_at,
      updatedAt: posts.updated_at,
      title: posts.title,
      url: posts.url,
      description: posts.description,
      publishedAt: posts.published_at,
      feedId: posts.feed_id,
      feedName: feeds.name,
    })
    .from(posts)
    .innerJoin(feedFollows, eq(posts.feed_id, feedFollows.feed_id))
    .innerJoin(feeds, eq(posts.feed_id, feeds.id))
    .where(eq(feedFollows.user_id, userId))
    .orderBy(desc(posts.published_at))
    .limit(limit);
  return result;
}
