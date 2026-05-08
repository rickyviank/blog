"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then(res => res.json());

type FilterTab = "all" | "tech" | "thoughts";

export function Posts({ posts: initialPosts }) {
  const { data: posts } = useSWR("/api/posts", fetcher, {
    fallbackData: initialPosts,
    refreshInterval: 5000,
  });
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const filteredPosts = posts?.filter((post: { type?: string }) => {
    if (activeTab === "all") return true;
    return (post.type ?? "tech") === activeTab;
  }) ?? [];

  return (
    <Suspense fallback={null}>
      <main className="max-w-3xl m-auto mb-10">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight mb-1">Blog</h1>
          <p className="text-neutral-500 dark:text-neutral-400 text-sm">
            Tech insights and learnings
          </p>
        </div>

        <div className="flex gap-2 mb-8">
          {(["all", "tech", "thoughts"] as FilterTab[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700"
              }`}
            >
              {tab === "all" ? "All" : tab === "tech" ? "Tech" : "Thoughts"}
            </button>
          ))}
        </div>

        <List posts={filteredPosts} />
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
      {posts.map((post: { id: string; date: string; title: string; type?: string; viewsFormatted?: string }, i: number) => {
        const isTech = (post.type ?? "tech") === "tech";
        return (
          <li
            key={post.id}
            className={`group ${i < posts.length - 1 ? "border-b border-neutral-200 dark:border-neutral-800" : ""}`}
          >
            <Link href={`/${new Date(post.date).getFullYear()}/${post.id}`}>
              <span className="flex py-5 gap-4 md:gap-8 items-baseline">
                <span className="w-28 shrink-0 text-neutral-400 dark:text-neutral-500 text-sm">
                  {formatDate(post.date)}
                </span>
                <span className="grow flex items-baseline gap-2">
                  <span className="text-base font-semibold dark:text-gray-100 group-hover:text-neutral-500 dark:group-hover:text-neutral-300 transition-colors">
                    {post.title}
                  </span>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0 ${
                    isTech
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                      : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                  }`}>
                    {isTech ? "Tech" : "Thoughts"}
                  </span>
                </span>
                {post.viewsFormatted && Number(post.viewsFormatted.replace(/,/g, "")) > 0 && (
                  <span className="text-xs text-neutral-400 dark:text-neutral-500 shrink-0">
                    {post.viewsFormatted} views
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
