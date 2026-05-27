"use client";

import Image from "next/image";
import Link from "next/link";

const LOGO_ASPECT = {
  dark: 2543 / 665,
  light: 2543 / 703,
} as const;

interface LogoProps {
  height?: number;
  className?: string;
  linkTo?: string;
}

function LogoImage({
  variant,
  height,
  className,
}: {
  variant: keyof typeof LOGO_ASPECT;
  height: number;
  className?: string;
}) {
  const src = variant === "dark" ? "/logo-white.png" : "/logo-dark.png";
  const width = Math.round(height * LOGO_ASPECT[variant]);

  return (
    <Image
      src={src}
      alt="Chinonso Daniel"
      height={height}
      width={width}
      className={`object-contain transition-opacity duration-300 ${
        variant === "dark" ? "logo-for-dark" : "logo-for-light"
      } ${className ?? ""}`}
      priority
    />
  );
}

export function Logo({ height = 36, className = "", linkTo = "/" }: LogoProps) {
  const content = (
    <span className="inline-flex items-center">
      <LogoImage variant="dark" height={height} className={className} />
      <LogoImage variant="light" height={height} className={className} />
    </span>
  );

  if (!linkTo) return content;

  return (
    <Link href={linkTo} aria-label="Chinonso Daniel — Home">
      {content}
    </Link>
  );
}
