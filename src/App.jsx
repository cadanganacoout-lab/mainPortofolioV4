import { useCallback, useEffect, useState } from "react";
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

const transitionDurations = {
  cover: 420,
  loading: 1540,
  blackout: 260,
  reveal: 900,
};

function A1Experience({ onEnterB1, isTransitioning }) {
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
      <SiteHeader />

      <main id="main-content" className="landing-main" tabIndex="-1">
        <HeroSection />
        <AboutTeaserSection />
        <ProjectsTeaserSection />
      </main>
      <ContactSection
        onEnterB1={onEnterB1}
        isTransitioning={isTransitioning}
      />
    </div>
  );
}

function App() {
  const [experience, setExperience] = useState("a1");
  const [transitionPhase, setTransitionPhase] = useState("idle");
  const prefersReducedMotion = useReducedMotion();
  const isTransitioning =
    transitionPhase !== "idle" && transitionPhase !== "complete";

  const enterB1 = useCallback(() => {
    if (experience !== "a1" || transitionPhase !== "idle") return;

    if (prefersReducedMotion) {
      window.scrollTo({ top: 0, behavior: "auto" });
      setExperience("b1");
      setTransitionPhase("complete");
      return;
    }

    setTransitionPhase("cover");
  }, [experience, prefersReducedMotion, transitionPhase]);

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
    if (!isTransitioning || prefersReducedMotion) return undefined;

    const timerId = window.setTimeout(() => {
      if (transitionPhase === "cover") {
        window.scrollTo({ top: 0, behavior: "auto" });
        setExperience("b1");
        setTransitionPhase("loading");
      } else if (transitionPhase === "loading") {
        setTransitionPhase("blackout");
      } else if (transitionPhase === "blackout") {
        setTransitionPhase("reveal");
      } else if (transitionPhase === "reveal") {
        setTransitionPhase("complete");
      }
    }, transitionDurations[transitionPhase]);

    return () => window.clearTimeout(timerId);
  }, [isTransitioning, prefersReducedMotion, transitionPhase]);

  useEffect(() => {
    if (
      !prefersReducedMotion ||
      transitionPhase === "idle" ||
      transitionPhase === "complete"
    ) {
      return;
    }

    setExperience("b1");
    setTransitionPhase("complete");
  }, [prefersReducedMotion, transitionPhase]);

  return (
    <>
      <div
        className={`portfolio-experience-root is-${experience}`}
        aria-busy={isTransitioning}
        inert={isTransitioning}
      >
        {experience === "a1" ? (
          <A1Experience
            onEnterB1={enterB1}
            isTransitioning={isTransitioning}
          />
        ) : (
          <B1Experience
            isRevealed={transitionPhase === "complete"}
            focusOnReady={transitionPhase === "complete"}
          />
        )}
      </div>
      <ExperienceTransition phase={transitionPhase} />
    </>
  );
}

export default App;
