import { User } from "src/lib/db";
import {
  addFeed,
  createFeedFollow,
  feedUnfollow,
  getFeedFollowsForUser,
  getFeeds,
} from "src/lib/db/queries/feeds";
import { getName } from "src/lib/db/queries/user";
import { parseDuration, scrapeFeeds } from "src/utils";

export async function handlerAgg(cmdName: string, ...args: string[]) {
  if (args.length !== 1) {
    throw Error("Missing collecting feeds time interval");
  }

  const timeBeetweenReqStr = args[0];
  const timeBeetweenReq = parseDuration(timeBeetweenReqStr);
  console.log("Collecting feeds every:", timeBeetweenReq);

  scrapeFeeds().catch((err) => {
    console.log("Fetching feed failed: ", err);
  });

  const timerId = setInterval(async () => {
    scrapeFeeds().catch((err) => {
      console.log("Fetching feed failed: ", err);
    });
  }, timeBeetweenReq);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(timerId);
      resolve();
    });
  });
}

export async function handlerAddFeed(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length !== 2) {
    throw Error("Missing feed name and url");
  }

  const name = args[0];
  const url = args[1];
  const res = await addFeed(name, url, user.id);
  console.log(res);
}

export async function handlerFeeds(cmdName: string, ...args: string[]) {
  const feeds = await getFeeds();
  console.log(feeds);
  const map = new Map<string, string>();

  for (const feed of feeds) {
    let name: string;
    if (feed.user_id && !map.get(feed.user_id)) {
      name = await getName(feed.user_id);
      map.set(feed.user_id, name);
    }

    console.log("Feed: ", feed.name);
    console.log("URL: ", feed.url);
    console.log("Username: ", feed.user_id ? map.get(feed.user_id) : "");
  }
}

export async function handlerFollow(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  const url = args[0];
  if (!url) {
    throw Error("Missing feed url");
  }

  const feed = await createFeedFollow(user.id, url);

  console.log("User: ", user.name);
  console.log("Following Feed: ", feed.name);
}

export async function handlerUnfollow(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  const url = args[0];
  if (!url) {
    throw Error("Missing feed url");
  }

  const feed = await feedUnfollow(user.id, url);

  console.log("User: ", user.name);
  console.log("UnFollowing Feed: ", feed.name);
}

export async function handlerFollowing(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  const feeds = await getFeedFollowsForUser(user.id);

  for (let feed of feeds) {
    console.log("Feed name: ", feed.feeds.name);
  }
}
