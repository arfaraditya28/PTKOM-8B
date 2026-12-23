"use client";

import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Profile } from "@/components/landing/Profile";
import { Karakteristik } from "@/components/landing/Karakteristik";
import { Layanan } from "@/components/landing/Layanan";
import { Footer } from "@/components/layout/Footer";
import { useActiveSection } from "@/hooks/useActiveSection";

export default function HomePage() {
  const { activeSection, handleNavClick, handleLogoClick } =
    useActiveSection();

  return (
    <div id="top" className="min-h-screen bg-[#F1F1F1] text-[#1A202C]">
      <Navbar
        activeSection={activeSection}
        onNavClick={handleNavClick}
        onLogoClick={handleLogoClick}
      />

      <main id="konten">
        <Hero onNavClick={handleNavClick} />
        <Profile />
        <Karakteristik />
        <Layanan />
      </main>

      <Footer />
    </div>
  );
}
