"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";
import { formatCategory } from "@/lib/categories";
import { cn } from "@/lib/utils";

interface Post {
  id: string;
  title: string;
  slug: string;
  category: string;
  published: boolean;
  featured: boolean;
  views: number;
  publishedAt: Date | null;
  createdAt: Date;
  readingTime: number | null;
}

export function PostManager({ posts: initialPosts }: { posts: Post[] }) {
  const [posts, setPosts] = useState(initialPosts);
  const router = useRouter();

  async function togglePublish(slug: string, current: boolean) {
    await fetch(`/api/writing/${slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !current }),
    });
    setPosts((p) =>
      p.map((post) =>
        post.slug === slug ? { ...post, published: !current } : post
      )
    );
  }

  async function deletePost(slug: string) {
    if (!confirm("Delete this post? This cannot be undone.")) return;
    await fetch(`/api/writing/${slug}`, { method: "DELETE" });
    setPosts((p) => p.filter((post) => post.slug !== slug));
  }

  return (
    <div className="max-w-screen-lg space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">
            {posts.length} posts · {posts.filter((p) => p.published).length}{" "}
            published
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => router.push("/admin/writing/new")}
        >
          New post
        </Button>
      </div>

      <div className="bg-navy-900 border border-half border-navy-600">
        {posts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-body text-body-sm text-navy-500">
              No posts yet.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-navy-600">
            <div className="grid grid-cols-[1fr_140px_100px_100px_120px] gap-4 px-6 py-3 border-b border-navy-600">
              {["Title", "Category", "Status", "Views", "Actions"].map((h) => (
                <span
                  key={h}
                  className="font-body text-label-xs text-navy-500 uppercase-track"
                >
                  {h}
                </span>
              ))}
            </div>

            {posts.map((post) => (
              <div
                key={post.id}
                className="grid grid-cols-[1fr_140px_100px_100px_120px] gap-4 px-6 py-4 items-center hover:bg-navy-800 transition-colors duration-150"
              >
                <div>
                  <p className="font-body text-body-sm text-cream-600 truncate">
                    {post.title}
                  </p>
                  <p className="font-body text-label-xs text-navy-500 uppercase-track mt-0.5">
                    {post.publishedAt
                      ? formatDate(post.publishedAt, "MMM d, yyyy")
                      : "Draft"}
                    {post.readingTime ? ` · ${post.readingTime} min` : ""}
                  </p>
                </div>

                <span className="font-body text-label-xs text-navy-400 uppercase-track">
                  {formatCategory(post.category)}
                </span>

                <span
                  className={cn(
                    "font-body text-label-xs uppercase-track inline-flex items-center gap-1.5",
                    post.published ? "text-green-400" : "text-navy-500"
                  )}
                >
                  <span
                    className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      post.published ? "bg-green-400" : "bg-navy-500"
                    )}
                  />
                  {post.published ? "Live" : "Draft"}
                </span>

                <span className="font-body text-label-xs text-navy-400 uppercase-track">
                  {post.views.toLocaleString()}
                </span>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/writing/${post.slug}`}
                    className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors"
                  >
                    Edit
                  </Link>
                  <span className="text-navy-600">·</span>
                  <button
                    type="button"
                    onClick={() => togglePublish(post.slug, post.published)}
                    className="font-body text-label-xs text-navy-400 uppercase-track hover:text-cream-600 transition-colors"
                  >
                    {post.published ? "Unpublish" : "Publish"}
                  </button>
                  <span className="text-navy-600">·</span>
                  <button
                    type="button"
                    onClick={() => deletePost(post.slug)}
                    className="font-body text-label-xs text-red-600 uppercase-track hover:text-red-400 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
