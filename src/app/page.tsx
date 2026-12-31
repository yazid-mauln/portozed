import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PortfolioShell } from "@/components/providers/PortfolioContext";
import { ContactSection } from "@/components/sections/ContactSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { HomeSection } from "@/components/sections/HomeSection";
import { ManifestoSection } from "@/components/sections/ManifestoSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { TechStackMarquee } from "@/components/sections/TechStackMarquee";
import { BootPreloader } from "@/components/ui/BootPreloader";
import { CustomCursor } from "@/components/ui/CustomCursor";

export default function PortfolioPage() {
  return (
    <PortfolioShell>
      <BootPreloader />
      <CustomCursor />
      <Navbar />
      <main id="main-content" className="flex-1">
        <HomeSection />
        <TechStackMarquee />
        <ManifestoSection />
        <ProjectsSection />
        <ExperienceSection />
        <EducationSection />
        <ContactSection />
      </main>
      <Footer />
    </PortfolioShell>
  );
}
