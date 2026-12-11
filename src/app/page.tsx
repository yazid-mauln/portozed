import { Navbar } from "@/components/Navbar";
import { PortfolioMotionProvider } from "@/components/motion/MotionPrimitives";
import { ContactSection } from "@/components/sections/ContactSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { HomeSection } from "@/components/sections/HomeSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { PROFILE } from "@/data/portfolio";

export default function PortfolioPage() {
  return (
    <PortfolioMotionProvider>
      <div className="relative flex min-h-screen flex-col">
        <Navbar />
        <main id="main-content" className="flex-1">
          <HomeSection />
          <ProjectsSection />
          <EducationSection />
          <ExperienceSection />
          <ContactSection />
        </main>
        <footer className="border-t border-[var(--border-subtle)] bg-white">
          <div className="flex w-full flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:px-8 lg:px-12">
            <p className="font-medium text-[var(--ink-secondary)]">
              {PROFILE.name} · {PROFILE.location}
            </p>
            <a
              href="#home"
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--accent)]"
            >
              <span>Back to top</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 12.5V3.5M4 7.5L8 3.5L12 7.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </footer>
      </div>
    </PortfolioMotionProvider>
  );
}
