import Link from "next/link";
import { prisma } from "@/lib/prisma";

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
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div>
            <Link
              href="/"
              className="font-display text-[22px] font-light text-cream-600 hover:text-gold-600 transition-colors duration-300"
            >
              Chinonso<span className="text-gold-600">.</span>me
            </Link>
            <p className="font-body font-light text-body-sm text-navy-300 mt-3 max-w-[240px] leading-relaxed">
              {tagline}
            </p>
          </div>

          <div>
            <p className="font-body text-label-xs text-navy-500 uppercase-track mb-5">
              Navigate
            </p>
            <ul className="flex flex-col gap-3" role="list">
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

          <div>
            <p className="font-body text-label-xs text-navy-500 uppercase-track mb-5">
              Connect
            </p>
            <div className="flex flex-col gap-3">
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
    </footer>
  );
}
