"use client";

import Link from "next/link";
import { Suspense } from "react";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export function Posts({ posts: initialPosts }) {
  const { data: posts } = useSWR("/api/posts", fetcher, {
    fallbackData: initialPosts,
    refreshInterval: 5000,
  });

  return (
    <Suspense fallback={null}>
      <main className="max-w-3xl m-auto mb-10">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight mb-1">Blog</h1>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm">
            Tech insights and learnings
          </p>
        </div>

        <List posts={posts} />
      </main>
    </Suspense>
  );
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function List({ posts }) {
  return (
    <ul>
      {posts.map((post, i: number) => {
        return (
          <li
            key={post.id}
            className={`group ${i < posts.length - 1 ? "border-b border-neutral-200 dark:border-neutral-800" : ""}`}
          >
            <Link href={`/${new Date(post.date).getFullYear()}/${post.id}`}>
              <span className="flex py-5 gap-6 md:gap-10 items-baseline">
                <span className="w-28 shrink-0 text-neutral-400 dark:text-neutral-500 text-sm">
                  {formatDate(post.date)}
                </span>
                <span className="grow">
                  <span className="text-base font-semibold dark:text-gray-100 group-hover:text-neutral-500 dark:group-hover:text-neutral-300 transition-colors">
                    {post.title}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
