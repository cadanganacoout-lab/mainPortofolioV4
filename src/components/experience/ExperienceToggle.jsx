function ExperienceToggle({
  enabled,
  onToggle,
  disabled = false,
  className = "",
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-label="B1 experience"
      aria-checked={enabled}
      aria-busy={disabled}
      disabled={disabled}
      onClick={onToggle}
      className={`experience-toggle${enabled ? " is-on" : ""}${className ? ` ${className}` : ""}`}
    >
      <span className="experience-toggle-name">B1</span>
      <span className="experience-toggle-state">{enabled ? "On" : "Off"}</span>
      <span className="experience-toggle-track" aria-hidden="true">
        <span className="experience-toggle-thumb" />
      </span>
    </button>
  );
}

export default ExperienceToggle;
