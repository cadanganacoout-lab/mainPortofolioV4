import { useCallback, useEffect, useRef, useState } from "react";
import AboutTeaserSection from "./components/sections/AboutTeaserSection";
import ContactSection from "./components/sections/ContactSection";
import HeroSection from "./components/sections/HeroSection";
import ProjectsTeaserSection from "./components/sections/ProjectsTeaserSection";
import B1Experience from "./components/experience/B1Experience";
import ExperienceTransition from "./components/experience/ExperienceTransition";
import SiteHeader from "./components/layout/SiteHeader";
import { useReducedMotion } from "framer-motion";
import { useLandingSectionScroll } from "./hooks/useLandingSectionScroll";
import { useScrollReveal } from "./hooks/useScrollReveal";

function A1Experience({ onToggleExperience, isTransitioning }) {
  useLandingSectionScroll();
  useScrollReveal();

  useEffect(() => {
    document.title = "Gilang Faid — Portfolio";
    document.documentElement.classList.add("snap-landing");
    return () => {
      document.documentElement.classList.remove("snap-landing");
    };
  }, []);

  return (
    <div className="portfolio-page landing-page">
      <SiteHeader
        onToggleExperience={onToggleExperience}
        experienceEnabled={false}
        isExperienceTransitioning={isTransitioning}
      />

      <main id="main-content" className="landing-main" tabIndex="-1">
        <HeroSection />
        <AboutTeaserSection />
        <ProjectsTeaserSection />
      </main>
      <ContactSection />
    </div>
  );
}

function App() {
  const [experience, setExperience] = useState("a1");
  const [transitionPhase, setTransitionPhase] = useState("idle");
  const targetExperienceRef = useRef("b1");
  const prefersReducedMotion = useReducedMotion();
  const isTransitioning =
    transitionPhase === "cover" || transitionPhase === "reveal";

  const toggleExperience = useCallback(() => {
    if (isTransitioning) return;

    const nextExperience = experience === "a1" ? "b1" : "a1";
    targetExperienceRef.current = nextExperience;
    if (prefersReducedMotion) {
      window.scrollTo({ top: 0, behavior: "auto" });
      setExperience(nextExperience);
      setTransitionPhase("complete");
      return;
    }

    setTransitionPhase("cover");
  }, [experience, isTransitioning, prefersReducedMotion]);

  const handleCovered = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setExperience(targetExperienceRef.current);
    setTransitionPhase("reveal");
  }, []);

  const handleTransitionComplete = useCallback(() => {
    setTransitionPhase("complete");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "experience-b1",
      experience === "b1",
    );
    return () => document.documentElement.classList.remove("experience-b1");
  }, [experience]);

  useEffect(() => {
    document.body.classList.toggle("experience-transitioning", isTransitioning);
    return () => document.body.classList.remove("experience-transitioning");
  }, [isTransitioning]);

  useEffect(() => {
    if (
      !prefersReducedMotion ||
      transitionPhase === "idle" ||
      transitionPhase === "complete"
    ) {
      return;
    }

    setExperience(targetExperienceRef.current);
    setTransitionPhase("complete");
  }, [prefersReducedMotion, transitionPhase]);

  useEffect(() => {
    if (experience !== "a1" || transitionPhase !== "complete") return;
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, [experience, transitionPhase]);

  return (
    <>
      <div
        className={`portfolio-experience-root is-${experience}`}
        aria-busy={isTransitioning}
        inert={isTransitioning}
      >
        {experience === "a1" ? (
          <A1Experience
            onToggleExperience={toggleExperience}
            isTransitioning={isTransitioning}
          />
        ) : (
          <B1Experience
            onToggleExperience={toggleExperience}
            isTransitioning={isTransitioning}
            isRevealed={transitionPhase === "complete"}
            focusOnReady={transitionPhase === "complete"}
          />
        )}
      </div>
      <ExperienceTransition
        phase={transitionPhase}
        onCovered={handleCovered}
        onComplete={handleTransitionComplete}
      />
    </>
  );
}

export default App;
