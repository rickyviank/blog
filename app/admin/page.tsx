"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

type Subscriber = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};

type AdminPost = {
  id: string;
  slug: string;
  title: string;
  content: string;
  type: "TECH" | "THOUGHTS";
  published: boolean;
  createdAt: string;
  updatedAt: string;
  _count: { views: number };
};

type Stats = {
  subscriberCount: number;
  totalViews: number;
  postCount: number;
};

type Tab = "overview" | "posts" | "subscribers" | "editor";

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [stats, setStats] = useState<Stats>({ subscriberCount: 0, totalViews: 0, postCount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/subscribers").then(r => r.json()),
      fetch("/api/admin/posts").then(r => r.json()),
      fetch("/api/stats").then(r => r.json()),
    ]).then(([subData, postData, statsData]) => {
      setSubscribers(subData.subscribers ?? []);
      setPosts(postData.posts ?? []);
      setStats(statsData);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "posts", label: "Posts" },
    { id: "subscribers", label: "Subscribers" },
    { id: "editor", label: "New Post" },
  ];

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold dark:text-gray-100">Admin Dashboard</h1>
        <Link href="/" className="text-sm text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300">
          &larr; Back to blog
        </Link>
      </div>

      <div className="flex gap-1 mb-8 border-b border-neutral-200 dark:border-neutral-700">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.id
                ? "border-neutral-900 text-neutral-900 dark:border-white dark:text-white"
                : "border-transparent text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-neutral-500">Loading...</p>
      ) : (
        <>
          {activeTab === "overview" && <OverviewTab stats={stats} />}
          {activeTab === "posts" && <PostsTab posts={posts} />}
          {activeTab === "subscribers" && <SubscribersTab subscribers={subscribers} />}
          {activeTab === "editor" && <EditorTab onSave={(post: AdminPost) => setPosts(prev => [post, ...prev])} />}
        </>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-lg p-6">
      <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-1">{label}</p>
      <p className="text-3xl font-bold dark:text-gray-100">{value}</p>
    </div>
  );
}

function OverviewTab({ stats }: { stats: Stats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <StatCard label="Total Subscribers" value={stats.subscriberCount} />
      <StatCard label="Unique Page Views" value={stats.totalViews} />
      <StatCard label="Posts in Database" value={stats.postCount} />
    </div>
  );
}

function PostsTab({ posts }: { posts: AdminPost[] }) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-12 text-neutral-500">
        <p>No posts in the database yet.</p>
        <p className="text-sm mt-1">Posts created via the editor will appear here.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-neutral-200 dark:border-neutral-700">
            <th className="text-left py-3 px-2 font-medium text-neutral-500">Title</th>
            <th className="text-left py-3 px-2 font-medium text-neutral-500">Type</th>
            <th className="text-left py-3 px-2 font-medium text-neutral-500">Status</th>
            <th className="text-right py-3 px-2 font-medium text-neutral-500">Views</th>
            <th className="text-right py-3 px-2 font-medium text-neutral-500">Created</th>
          </tr>
        </thead>
        <tbody>
          {posts.map(post => (
            <tr key={post.id} className="border-b border-neutral-100 dark:border-neutral-800">
              <td className="py-3 px-2 dark:text-gray-100">{post.title}</td>
              <td className="py-3 px-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  post.type === "TECH"
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                    : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                }`}>
                  {post.type === "TECH" ? "Tech" : "Thoughts"}
                </span>
              </td>
              <td className="py-3 px-2">
                <span className={`text-xs ${post.published ? "text-green-600" : "text-neutral-400"}`}>
                  {post.published ? "Published" : "Draft"}
                </span>
              </td>
              <td className="py-3 px-2 text-right text-neutral-500">{post._count.views}</td>
              <td className="py-3 px-2 text-right text-neutral-500">
                {new Date(post.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SubscribersTab({ subscribers }: { subscribers: Subscriber[] }) {
  if (subscribers.length === 0) {
    return (
      <div className="text-center py-12 text-neutral-500">
        <p>No subscribers yet.</p>
        <p className="text-sm mt-1">Subscribers from tech posts will appear here.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-neutral-200 dark:border-neutral-700">
            <th className="text-left py-3 px-2 font-medium text-neutral-500">Name</th>
            <th className="text-left py-3 px-2 font-medium text-neutral-500">Email</th>
            <th className="text-right py-3 px-2 font-medium text-neutral-500">Subscribed</th>
          </tr>
        </thead>
        <tbody>
          {subscribers.map(sub => (
            <tr key={sub.id} className="border-b border-neutral-100 dark:border-neutral-800">
              <td className="py-3 px-2 dark:text-gray-100">{sub.name}</td>
              <td className="py-3 px-2 text-neutral-500">{sub.email}</td>
              <td className="py-3 px-2 text-right text-neutral-500">
                {new Date(sub.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EditorTab({ onSave }: { onSave: (post: AdminPost) => void }) {
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState<"TECH" | "THOUGHTS">("TECH");
  const [published, setPublished] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !title || !content) return;
    setStatus("saving");
    try {
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, title, content, type, published }),
      });
      if (res.ok) {
        const data = await res.json();
        setStatus("saved");
        onSave(data.post);
        setSlug("");
        setTitle("");
        setContent("");
        setType("TECH");
        setPublished(false);
        setTimeout(() => setStatus("idle"), 2000);
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <div>
        <label className="block text-sm font-medium mb-1 dark:text-gray-200">Slug</label>
        <input
          type="text"
          value={slug}
          onChange={e => setSlug(e.target.value)}
          placeholder="my-post-slug"
          required
          className="w-full px-3 py-2 text-sm rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 dark:text-gray-200">Title</label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Post title"
          required
          className="w-full px-3 py-2 text-sm rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 dark:text-gray-200">Type</label>
        <select
          value={type}
          onChange={e => setType(e.target.value as "TECH" | "THOUGHTS")}
          className="w-full px-3 py-2 text-sm rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="TECH">Tech</option>
          <option value="THOUGHTS">Thoughts</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 dark:text-gray-200">
          Content (MDX supported — text, code blocks, images, charts)
        </label>
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder={"# My Post\n\nWrite your content here...\n\n```js\nconsole.log('hello');\n```"}
          required
          rows={16}
          className="w-full px-3 py-2 text-sm rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="published"
          checked={published}
          onChange={e => setPublished(e.target.checked)}
          className="rounded border-neutral-300 dark:border-neutral-600"
        />
        <label htmlFor="published" className="text-sm dark:text-gray-200">Publish immediately</label>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={status === "saving"}
          className="px-6 py-2 text-sm font-medium rounded-md bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:opacity-80 transition-opacity disabled:opacity-50"
        >
          {status === "saving" ? "Saving..." : "Save Post"}
        </button>
        {status === "saved" && <span className="text-sm text-green-600">Post saved!</span>}
        {status === "error" && <span className="text-sm text-red-500">Failed to save</span>}
      </div>
    </form>
  );
}
