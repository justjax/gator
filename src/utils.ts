import { fetchFeed } from "./api";
import { Feed, User } from "./lib/db";
import { getNextFeedToFetch, markFeedFetched } from "./lib/db/queries/feeds";
import { createPost } from "./lib/db/queries/posts";

export function printFeed(feed: Feed, user: User) {
  console.log(user, feed);
}

export async function scrapeFeeds() {
  const feed = await getNextFeedToFetch();
  if (!feed) {
    console.log("No feeds followed...");
    return;
  }

  const { id, url, name } = feed;
  await markFeedFetched(id);

  const newFeeds = await fetchFeed(url);
  if (!newFeeds) {
    return;
  }

  for (const f of newFeeds.item) {
    const { title, link, description, pubDate } = f;
    await createPost(id, title, link, pubDate, description);
  }
}

export function parseDuration(duration: string) {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = duration.match(regex);
  if (!match) {
    throw Error("Wrong time format.");
  }

  const value = match[1];
  const time = match[2] as "h" | "m" | "s";

  const durationToMs = {
    h: 3_600_000,
    m: 60_000,
    s: 1_000,
  };

  return durationToMs[time] * Number(value);
}
