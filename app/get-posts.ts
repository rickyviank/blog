import postsData from "./posts.json";
import redis from "./redis";
import commaNumber from "comma-number";
import { prisma } from "./db";

export type PostType = "tech" | "thoughts";

export type Post = {
  id: string;
  date: string;
  title: string;
  type: PostType;
  views: number;
  viewsFormatted: string;
};

// shape of the HSET in redis
type Views = {
  [key: string]: string;
};

export const getPosts = async () => {
  let allViews: null | Views = null;
  try {
    allViews = redis ? await redis.hgetall("views") : null;
  } catch {
    allViews = null;
  }

  let uniqueViewCounts: Record<string, number> = {};
  try {
    const viewData = await prisma.uniqueView.groupBy({
      by: ["postSlug"],
      _count: { visitorHash: true },
    });
    for (const v of viewData) {
      uniqueViewCounts[v.postSlug] = v._count.visitorHash;
    }
  } catch {
    uniqueViewCounts = {};
  }

  const posts = postsData.posts.map((post): Post => {
    const redisViews = Number(allViews?.[post.id] ?? 0);
    const uniqueViews = uniqueViewCounts[post.id] ?? 0;
    const views = Math.max(redisViews, uniqueViews);
    return {
      ...post,
      type: (post.type ?? "tech") as PostType,
      views,
      viewsFormatted: commaNumber(views),
    };
  });
  return posts;
};
