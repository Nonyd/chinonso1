import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageViewTracker } from "@/components/layout/PageViewTracker";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let maintenance = false;
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "maintenanceMode" },
    });
    maintenance = setting?.value === "true";
  } catch {
    /* ignore */
  }

  if (maintenance) {
    const session = await auth();
    if (!session) {
      return (
        <div className="min-h-screen bg-navy-950 flex items-center justify-center px-10">
          <div className="max-w-[480px] text-center">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="h-px w-8 bg-gold-600" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                chinonso.me
              </span>
              <div className="h-px w-8 bg-gold-600" />
            </div>
            <h1 className="font-display font-light text-cream-600 text-[40px] leading-tight mb-4">
              Something is<br /><span className="italic text-gold-600">coming.</span>
            </h1>
            <p className="font-body font-light text-body-lg text-navy-300">
              The site is currently being updated. Check back soon.
            </p>
          </div>
        </div>
      );
    }
  }

  return (
    <>
      <Navbar />
      <PageViewTracker />
      <main>{children}</main>
      <Footer />
    </>
  );
}
