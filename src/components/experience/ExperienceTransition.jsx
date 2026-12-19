function ExperienceTransition({ phase }) {
  if (phase === "idle" || phase === "complete") return null;

  return (
    <div
      className={`b1-transition b1-transition-${phase}`}
      aria-hidden="true"
    >
      {phase === "loading" && (
        <div className="b1-transition-loader" />
      )}
    </div>
  );
}

export default ExperienceTransition;
