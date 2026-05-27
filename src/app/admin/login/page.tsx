import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin Login — chinonso.me",
  robots: { index: false, follow: false },
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: { expired?: string };
}) {
  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center px-6">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-10">
          <p className="font-display text-[22px] font-light text-cream-600 tracking-wide">
            Chinonso<span className="text-gold-600">.</span>me
          </p>
          <p className="font-body text-label-xs text-navy-500 uppercase-track mt-2">
            Admin panel
          </p>
        </div>

        {searchParams.expired && (
          <div className="bg-navy-800 border border-half border-gold-600 px-4 py-3 mb-4">
            <p className="font-body text-body-sm text-gold-200">
              Your session expired. Please sign in again.
            </p>
          </div>
        )}

        <div className="bg-navy-900 border border-half border-navy-600 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px w-6 bg-gold-600" aria-hidden="true" />
            <span className="font-body text-label-xs text-gold-600 uppercase-track">
              Sign in
            </span>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
