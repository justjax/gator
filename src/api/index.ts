import { XMLParser } from "fast-xml-parser";
import { z } from "zod";

export type ChannelItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export type Channel = {
  title: string;
  link: string;
  description: string;
  generator: string;
  language: string;
  lastBuildDate: string;
  "atom:link": string;
  item: ChannelItem[];
};

export async function fetchFeed(feedURL: string) {
  const resp = await fetch(feedURL, {
    headers: {
      "User-Agent": "gator",
    },
  });

  const text = await resp.text();

  const parser = new XMLParser();

  const data = parser.parse(text);
  if (!("rss" in data) || !("channel" in data["rss"])) {
    throw Error("No RSS metadata");
  }

  const channel = parseChannel(data["rss"]["channel"]);
  return channel;
}

function parseChannel(data: any): Channel | null {
  const ChannelItemSchema = z.object({
    title: z.string().nonempty(),
    link: z.string().nonempty(),
    description: z.string().nonempty(),
    pubDate: z.string().nonempty(),
  });

  const ChannelSchema = z.object({
    title: z.string().nonempty(),
    link: z.string().nonempty(),
    description: z.string().nonempty(),
    generator: z.string().nonempty(),
    language: z.string().nonempty(),
    lastBuildDate: z.string().nonempty(),
    "atom:link": z.string(),
    item: z.array(ChannelItemSchema),
  });

  try {
    return ChannelSchema.parse(data);
  } catch {
    return null;
  }
}
