"use client";

import { useCallback } from "react";
import { PROFILE } from "@/data/portfolio";
import { HeroScrollParallax } from "@/components/motion/MotionPrimitives";
import ProfileCard from "@/components/ui/ProfileCard";

export function HeroProfileCard() {
  const handleContactClick = useCallback(() => {
    const contactSection = document.getElementById("contact");
    if (!contactSection) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    contactSection.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });

    const nameInput = document.getElementById("contact-name");
    if (nameInput instanceof HTMLElement) {
      window.setTimeout(
        () => nameInput.focus({ preventScroll: true }),
        prefersReduced ? 0 : 450
      );
    }
  }, []);

  return (
    <HeroScrollParallax
      exitY={-56}
      className="flex justify-center lg:col-span-5 lg:justify-end"
    >
      <ProfileCard
        name={PROFILE.name}
        title={PROFILE.role}
        handle="yazid-mauln"
        status="Online"
        statusColor="#4cc38a"
        contactText="Contact"
        avatarUrl="/Ajid.png"
        miniAvatarUrl="/Ajid.png"
        iconUrl="/logo.png"
        holo={1}
        glare={0}
        tiltStrength={25}
        parallax={0}
        radius={12}
        enableTilt={true}
        intro={true}
        showUserInfo={true}
        enableMobileTilt={false}
        theme="dark"
        backdropColor="#141b2d"
        priority={true}
        onContactClick={handleContactClick}
      />
    </HeroScrollParallax>
  );
}
