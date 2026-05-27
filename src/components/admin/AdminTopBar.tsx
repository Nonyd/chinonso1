"use client";

import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/Button";

const pageTitles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/cms": "Pages & Content",
  "/admin/writing": "Writing",
  "/admin/books": "Books",
  "/admin/orders": "Orders",
  "/admin/messages": "Messages",
  "/admin/media": "Media Library",
  "/admin/analytics": "Analytics",
  "/admin/settings": "Settings",
};

function resolveTitle(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname];
  if (pathname.startsWith("/admin/writing/new")) return "New post";
  if (pathname.startsWith("/admin/writing/")) return "Edit post";
  return "Admin";
}

export function AdminTopBar() {
  const pathname = usePathname();
  const title = resolveTitle(pathname);

  return (
    <header className="h-[64px] bg-navy-900 border-b border-half border-navy-600 flex items-center justify-between px-8 shrink-0">
      <h1 className="font-body text-body-lg font-medium text-cream-600">
        {title}
      </h1>
      <div className="flex items-center gap-4">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors duration-150 hidden md:inline"
        >
          View site ↗
        </a>
        <Button
          variant="outline"
          size="sm"
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
        >
          Sign out
        </Button>
      </div>
    </header>
  );
}
