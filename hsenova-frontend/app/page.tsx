import type { Metadata } from "next";
import LandingNavbar from "@/src/features/landing/components/LandingNavbar";
import Hero from "@/src/features/landing/components/Hero";
import LandingFooter from "@/src/features/landing/components/LandingFooter";
import { CtaBand, Faq, Features, HowItWorks, Roles, StatsBand } from "@/src/features/landing/components/Sections";

export const metadata: Metadata = {
  title: "HSENova · Safety management platform",
  description:
    "HSENova centralizes your health, safety and environment operations: incidents, risks, inspections, audits, corrective actions and trainings for every site.",
};

/** Page d'accueil publique (aucune connexion requise) */
export default function Home() {
  return (
    <>
      <LandingNavbar />
      <main>
        <Hero />
        <StatsBand />
        <Features />
        <HowItWorks />
        <Roles />
        <CtaBand />
        <Faq />
      </main>
      <LandingFooter />
    </>
  );
}
