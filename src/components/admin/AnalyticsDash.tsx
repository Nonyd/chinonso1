"use client";

import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";
import { formatCategory } from "@/lib/categories";
import { AdminStatCard } from "@/components/admin/AdminStatCard";
import Link from "next/link";

interface Props {
  totalViews: number;
  recentViews: number;
  topPosts: { title: string; slug: string; views: number; category: string }[];
  totalRevNgn: number;
  totalRevUsd: number;
}

export function AnalyticsDash({
  totalViews,
  recentViews,
  topPosts,
  totalRevNgn,
  totalRevUsd,
}: Props) {
  return (
    <div className="max-w-screen-lg space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <AdminStatCard label="Total page views" value={totalViews.toLocaleString()} sub="All time" />
        <AdminStatCard label="Views (30 days)" value={recentViews.toLocaleString()} sub="Last 30 days" />
        <AdminStatCard label="Revenue NGN" value={formatPriceNGN(totalRevNgn)} sub="All time" accent />
        <AdminStatCard label="Revenue USD" value={formatPriceUSD(totalRevUsd)} sub="All time" accent />
      </div>

      <div className="bg-navy-900 border border-half border-navy-600">
        <div className="px-6 py-4 border-b border-half border-navy-600">
          <h2 className="font-body text-body-sm font-medium text-cream-600">Top posts by views</h2>
        </div>
        {topPosts.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="font-body text-body-sm text-navy-500">No posts published yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-navy-600">
            {topPosts.map((post, i) => (
              <div
                key={post.slug}
                className="px-6 py-4 grid grid-cols-[32px_1fr_120px_100px] gap-4 items-center"
              >
                <span className="font-display text-[18px] font-light text-navy-600">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <Link
                    href={`/writing/${post.slug}`}
                    target="_blank"
                    className="font-body text-body-sm text-cream-600 hover:text-gold-600 transition-colors truncate block"
                  >
                    {post.title}
                  </Link>
                </div>
                <span className="font-body text-label-xs text-navy-500 uppercase-track">
                  {formatCategory(post.category)}
                </span>
                <span className="font-body text-body-sm text-gold-600 text-right">
                  {post.views.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="font-body text-label-xs text-navy-600 uppercase-track">
        Page view data is collected from all public page visits. View counts on posts are tracked
        per visit via the ViewTracker component.
      </p>
    </div>
  );
}
