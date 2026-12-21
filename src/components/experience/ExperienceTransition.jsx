import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

const POINT_COUNT = 10;
const PATH_OFFSETS = [0, 7];
const POINT_VARIATIONS = Array.from({ length: POINT_COUNT }, (_, index) =>
  Math.sin(index * 1.7) * 6,
);

function buildPath(points) {
  let path = `M 0 0 H 100 L 100 ${points[POINT_COUNT - 1]}`;

  for (let index = POINT_COUNT - 2; index >= 0; index -= 1) {
    const point = ((index + 1) / (POINT_COUNT - 1)) * 100;
    const controlPoint = point - 100 / (POINT_COUNT - 1) / 2;
    const x = (index / (POINT_COUNT - 1)) * 100;
    path += ` C ${controlPoint} ${points[index + 1]} ${controlPoint} ${points[index]} ${x} ${points[index]}`;
  }

  return `${path} V 0 Z`;
}

function ExperienceTransition({ phase, onCovered, onComplete }) {
  const pathsRef = useRef([]);

  useLayoutEffect(() => {
    if (phase !== "cover" && phase !== "reveal") return undefined;

    const isCovering = phase === "cover";
    const pointsByPath = PATH_OFFSETS.map((offset) =>
      POINT_VARIATIONS.map(
        (variation) => (isCovering ? -110 : 115) + offset + variation,
      ),
    );
    const paths = pathsRef.current;
    const renderPaths = () => {
      paths.forEach((path, index) => {
        if (path) path.setAttribute("d", buildPath(pointsByPath[index]));
      });
    };

    renderPaths();

    const timeline = gsap.timeline({
      defaults: { duration: 0.78, ease: "power2.inOut" },
      onUpdate: renderPaths,
      onComplete: isCovering ? onCovered : onComplete,
    });

    pointsByPath.forEach((points, pathIndex) => {
      const pathDelay = pathIndex * 0.14;
      points.forEach((_, pointIndex) => {
        const variation = POINT_VARIATIONS[pointIndex];
        const target =
          (isCovering ? 115 : -110) + PATH_OFFSETS[pathIndex] + variation;
        timeline.to(
          points,
          { [pointIndex]: target },
          pathDelay + (pointIndex / (POINT_COUNT - 1)) * 0.18,
        );
      });
    });

    return () => timeline.kill();
  }, [phase, onComplete, onCovered]);

  if (phase !== "cover" && phase !== "reveal") return null;

  return (
    <div className="experience-transition" aria-hidden="true">
      <svg
        className="experience-transition-shapes"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient
            id="experience-transition-paper"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor="#fbceb1" />
            <stop offset="100%" stopColor="#f7f7f4" />
          </linearGradient>
          <linearGradient
            id="experience-transition-ink"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor="#20201e" />
            <stop offset="100%" stopColor="#121212" />
          </linearGradient>
        </defs>
        <path
          fill="url(#experience-transition-paper)"
          ref={(element) => {
            pathsRef.current[0] = element;
          }}
        />
        <path
          fill="url(#experience-transition-ink)"
          ref={(element) => {
            pathsRef.current[1] = element;
          }}
        />
      </svg>
    </div>
  );
}

export default ExperienceTransition;
