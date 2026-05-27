"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";

interface WelcomeScreenProps {
  imageSrc: string;
  imageAlt?: string;
}

export function WelcomeScreen({
  imageSrc,
  imageAlt = "Chinonso Daniel",
}: WelcomeScreenProps) {
  const hasImage = imageSrc.trim() !== "";
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.3 });

      if (imageRef.current) {
        tl.fromTo(
          imageRef.current,
          { scale: 1.08, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1.6, ease: "power3.out" }
        );
      }

      tl.fromTo(
        ".welcome-name-char",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.0, ease: "power3.out", stagger: 0.06 },
        imageRef.current ? "-=1.0" : 0
      )
        .fromTo(
          ".welcome-eyebrow",
          { opacity: 0, x: -16 },
          { opacity: 1, x: 0, duration: 0.7, ease: "power2.out" },
          "-=0.6"
        )
        .fromTo(
          scrollHintRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
          "-=0.2"
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const overlay = overlayRef.current;
    const content = contentRef.current;

    if (!section || !overlay || !content) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: 1.2,
          pin: true,
          anticipatePin: 1,
        },
      });

      if (imageRef.current) {
        tl.to(
          imageRef.current,
          {
            scale: 1.18,
            ease: "none",
          },
          0
        );
      }

      tl.to(
        overlay,
        {
          opacity: 0.75,
          ease: "none",
        },
        0
      )
        .to(
          content,
          {
            opacity: 0,
            y: -30,
            ease: "power1.in",
          },
          0
        )
        .to(
          scrollHintRef.current,
          {
            opacity: 0,
            ease: "none",
          },
          0
        );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen overflow-hidden bg-navy-950 welcome-image"
      aria-label="Welcome"
    >
      {hasImage && (
        <div ref={imageWrapRef} className="absolute inset-0 w-full h-full">
          <div ref={imageRef} className="absolute inset-0 w-full h-full">
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              priority
              className="object-cover object-center"
              sizes="100vw"
            />
          </div>
        </div>
      )}

      {!hasImage && (
        <div className="absolute inset-0 bg-navy-950 flex items-center justify-center">
          <div className="text-center opacity-20">
            <p className="font-body text-label-xs text-navy-400 uppercase-track">
              Welcome image not set — upload via Admin → Settings → Site
            </p>
          </div>
        </div>
      )}

      <div
        ref={overlayRef}
        className="absolute inset-0 z-10"
        style={{
          background:
            "linear-gradient(to top, #0d1726 0%, #0d172680 40%, transparent 70%), linear-gradient(to right, #0d172640 0%, transparent 60%)",
          opacity: 0.65,
        }}
      />

      <div className="absolute top-8 left-10 z-20 welcome-eyebrow">
        <p
          className="font-body text-label-xs text-navy-400 uppercase-track"
          aria-hidden="true"
        >
          Founder · Author · Executive
        </p>
      </div>
      <div className="absolute top-8 right-10 z-20 welcome-eyebrow">
        <p
          className="font-body text-label-xs text-navy-400 uppercase-track"
          aria-hidden="true"
        >
          Abuja, Nigeria
        </p>
      </div>

      <div
        ref={contentRef}
        className="absolute bottom-0 left-0 right-0 z-20 px-10 pb-12 md:px-16 md:pb-16"
      >
        <div className="flex items-center gap-3 mb-6 welcome-eyebrow">
          <div className="h-px w-10 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            chinonso.me
          </span>
        </div>

        <h1 className="font-display font-light leading-none text-cream-600 overflow-hidden">
          {"Chinonso".split("").map((char, i) => (
            <span
              key={i}
              className="welcome-name-char inline-block"
              style={{ fontSize: "clamp(52px, 8vw, 96px)" }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
          <br />
          <span
            className="welcome-name-char inline-block font-display italic text-gold-600"
            style={{ fontSize: "clamp(52px, 8vw, 96px)" }}
          >
            Daniel.
          </span>
        </h1>

        <div
          ref={scrollHintRef}
          className="flex items-center gap-4 mt-8"
          aria-hidden="true"
        >
          <div className="h-px w-10 bg-navy-500" />
          <span className="font-body text-label-xs text-navy-500 uppercase-track">
            Scroll to enter
          </span>
          <div className="w-px h-8 bg-navy-600 relative overflow-hidden">
            <div
              className="absolute top-0 left-0 w-full bg-gold-600"
              style={{
                height: "40%",
                animation: "scrollDrop 1.8s ease-in-out infinite",
              }}
            />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scrollDrop {
          0%   { top: -40%; opacity: 0; }
          20%  { opacity: 1; }
          80%  { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </section>
  );
}
