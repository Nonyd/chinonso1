import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Logo } from "@/components/ui/Logo";

const footerLinks = [
  { label: "Story", href: "/about" },
  { label: "Books", href: "/books" },
  { label: "Writing", href: "/writing" },
  { label: "Connect", href: "/connect" },
];

export async function Footer() {
  const year = new Date().getFullYear();

  let tagline   = "Gospel music executive, founder, author. Based in Abuja, Nigeria.";
  let copyright = "Okafor Chinonso Daniel";

  try {
    const settings = await prisma.siteSetting.findMany({
      where: { key: { in: ["footerTagline", "copyrightName"] } },
    });
    settings.forEach((s) => {
      if (s.key === "footerTagline") tagline   = s.value || tagline;
      if (s.key === "copyrightName") copyright = s.value || copyright;
    });
  } catch {
    /* use defaults if DB unavailable */
  }

  return (
    <footer className="bg-navy-900 border-t border-half border-navy-600">
      {/* Main footer grid */}
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16 pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-12 md:gap-20 mb-16">

          {/* Brand column */}
          <div className="max-w-[300px]">
            <Logo height={28} />
            <p className="font-body font-light text-body-sm text-navy-300 mt-5 leading-relaxed">
              {tagline}
            </p>
            <div className="flex items-center gap-3 mt-8">
              <div className="h-px w-6 bg-gold-600 opacity-60" aria-hidden="true" />
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Faith · Industry · Legacy
              </span>
            </div>
          </div>

          {/* Navigate */}
          <div>
            <p className="font-body text-label-xs text-navy-500 uppercase-track mb-6">
              Navigate
            </p>
            <ul className="flex flex-col gap-4" role="list">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-body font-light text-body-sm text-navy-300 hover:text-gold-600 transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div>
            <p className="font-body text-label-xs text-navy-500 uppercase-track mb-6">
              Connect
            </p>
            <div className="flex flex-col gap-4">
              <Link
                href="/connect"
                className="font-body font-light text-body-sm text-navy-300 hover:text-gold-600 transition-colors duration-300"
              >
                Send a message
              </Link>
              <Link
                href="/books"
                className="font-body font-light text-body-sm text-navy-300 hover:text-gold-600 transition-colors duration-300"
              >
                Get the books
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-half border-navy-600 pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="font-body text-label-xs text-navy-500 uppercase-track">
            © {year} {copyright}. All rights reserved.
          </p>
          <p className="font-body text-label-xs text-navy-500 uppercase-track">
            Built by{" "}
            <a
              href="https://sonshubmedia.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-navy-400 hover:text-gold-600 transition-colors duration-300"
            >
              SonsHub Media
            </a>
          </p>
        </div>
      </div>

      {/* Editorial large wordmark */}
      <div className="overflow-hidden border-t border-half border-navy-600" aria-hidden="true">
        <p
          className="font-display font-light text-navy-800 text-center leading-[0.85] py-4 select-none tracking-tight"
          style={{ fontSize: "clamp(56px, 11vw, 148px)" }}
        >
          Chinonso Daniel.
        </p>
      </div>
    </footer>
  );
}
