import { AppShell } from "@/components/AppShell";
import { CaseExplorer } from "@/components/cases/CaseExplorer";
import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { HowIWork } from "@/components/HowIWork";
import { GtmLab } from "@/components/lab/GtmLab";
import { SiteHeader } from "@/components/SiteHeader";
import { StackSection } from "@/components/StackSection";
import { Trajectory } from "@/components/Trajectory";

export default function HomePage() {
  return (
    <AppShell>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <SiteHeader />
      <main id="conteudo" tabIndex={-1}>
        <Hero />
        <CaseExplorer />
        <GtmLab />
        <StackSection />
        <HowIWork />
        <Trajectory />
      </main>
      <Contact />
    </AppShell>
  );
}
