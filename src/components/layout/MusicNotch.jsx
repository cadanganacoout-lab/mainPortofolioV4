import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Music2,
  Pause,
  Play,
  Settings2,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  musicTracks,
  useMusicPlayer,
} from "../../context/MusicPlayerContext";
import "../../styles/music-notch.css";

const autoHideDelay = 80;

function formatMusicTime(time) {
  const totalSeconds = Number.isFinite(time) ? Math.max(0, Math.floor(time)) : 0;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function getLyricLines(track) {
  if (!Array.isArray(track.lyrics)) return [];

  return track.lyrics.filter(
    (line) =>
      line &&
      Number.isFinite(line.start) &&
      typeof line.text === "string" &&
      line.text.trim().length > 0,
  );
}

function parseLrcLyrics(contents) {
  const lyrics = [];
  const timestampPattern = /\[(\d+):([0-5]\d)(?:\.(\d{1,3}))?\]/g;

  for (const line of contents.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const timestamps = [...line.matchAll(timestampPattern)];
    const text = line.replace(timestampPattern, "").trim();
    if (!text) continue;

    for (const [, minutes, seconds, fraction = "0"] of timestamps) {
      lyrics.push({
        start:
          Number(minutes) * 60 +
          Number(seconds) +
          Number(`0.${fraction}`),
        text,
      });
    }
  }

  return lyrics.sort((first, second) => first.start - second.start);
}

function MusicNotch() {
  const {
    currentTime,
    duration,
    isMuted,
    musicOn,
    seekTo,
    selectedTrack,
    startMusic,
    setIsMuted,
    setMusicOn,
    setSelectedTrack,
    setVolume,
    volume,
  } = useMusicPlayer();
  const [isOpen, setIsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isB1, setIsB1] = useState(() =>
    document.documentElement.classList.contains("experience-b1"),
  );
  const [loadedLyrics, setLoadedLyrics] = useState({
    trackFileName: null,
    lines: [],
    status: "idle",
  });
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const settingsRef = useRef(null);
  const dockLyricRef = useRef(null);
  const triggerRef = useRef(null);
  const settingsTriggerRef = useRef(null);
  const playbackControlRef = useRef(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const dragStartRef = useRef(null);
  const suppressTriggerClickRef = useRef(false);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsB1(document.documentElement.classList.contains("experience-b1"));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const inlineLyrics = getLyricLines(selectedTrack);
  const loadedTrackLyrics =
    loadedLyrics.trackFileName === selectedTrack.fileName ? loadedLyrics : null;
  const lyrics = inlineLyrics.length
    ? inlineLyrics
    : loadedTrackLyrics?.lines ?? [];
  const lyricsStatus = inlineLyrics.length
    ? "ready"
    : loadedTrackLyrics?.status ??
      (selectedTrack.lyricsFile ? "loading" : "unavailable");
  const activeLyricIndex = lyrics.reduce(
    (activeIndex, line, index) =>
      currentTime >= line.start ? index : activeIndex,
    -1,
  );
  const activeLyric =
    activeLyricIndex >= 0 ? lyrics[activeLyricIndex] : null;
  const dockLyric = musicOn ? activeLyric : null;
  const firstVisibleLyric = Math.max(0, activeLyricIndex - 1);
  const visibleLyrics = lyrics.slice(firstVisibleLyric, firstVisibleLyric + 4);
  const currentTrackIndex = Math.max(
    0,
    musicTracks.findIndex((track) => track.fileName === selectedTrack.fileName),
  );
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  useLayoutEffect(() => {
    const root = rootRef.current;
    const lyric = dockLyricRef.current;
    if (!isB1 || !root) return undefined;
    if (!lyric) {
      root.style.removeProperty("--notch-lyric-width");
      return undefined;
    }

    const updateLyricWidth = () => {
      const maxWidth = Math.min(512, window.innerWidth - 32);
      const contentWidth = Math.max(256, Math.ceil(lyric.scrollWidth + 28));
      root.style.setProperty(
        "--notch-lyric-width",
        `${Math.min(contentWidth, maxWidth)}px`,
      );
    };

    updateLyricWidth();
    window.addEventListener("resize", updateLyricWidth);
    return () => window.removeEventListener("resize", updateLyricWidth);
  }, [dockLyric?.text, isB1]);

  useEffect(() => {
    if (getLyricLines(selectedTrack).length) return undefined;

    if (!selectedTrack.lyricsFile) {
      setLoadedLyrics({
        trackFileName: selectedTrack.fileName,
        lines: [],
        status: "unavailable",
      });
      return undefined;
    }

    const controller = new AbortController();
    setLoadedLyrics({
      trackFileName: selectedTrack.fileName,
      lines: [],
      status: "loading",
    });

    const loadLyrics = async () => {
      try {
        const response = await fetch(selectedTrack.lyricsFile, {
          signal: controller.signal,
        });

        if (response.status === 404) {
          setLoadedLyrics({
            trackFileName: selectedTrack.fileName,
            lines: [],
            status: "unavailable",
          });
          return;
        }

        if (!response.ok) {
          throw new Error(`Lyrics request failed with status ${response.status}`);
        }

        const lines = parseLrcLyrics(await response.text());
        setLoadedLyrics({
          trackFileName: selectedTrack.fileName,
          lines,
          status: lines.length ? "ready" : "unavailable",
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error(`Failed to load lyrics for "${selectedTrack.title}"`, error);
        setLoadedLyrics({
          trackFileName: selectedTrack.fileName,
          lines: [],
          status: "error",
        });
      }
    };

    loadLyrics();
    return () => controller.abort();
  }, [selectedTrack]);

  useEffect(() => {
    const supportsHover =
      window.matchMedia(
        "(min-width: 641px) and (hover: hover) and (pointer: fine)",
      ).matches;
    if (!supportsHover) return undefined;

    let hideTimeout;

    const handlePointerMove = (event) => {
      if (event.pointerType === "touch" || !event.isPrimary) return;
      if (isB1 && musicOn) return;

      const triggerBounds = triggerRef.current?.getBoundingClientRect();
      const isOverTrigger =
        triggerBounds &&
        event.clientX >= triggerBounds.left &&
        event.clientX <= triggerBounds.right &&
        event.clientY >= triggerBounds.top &&
        event.clientY <= triggerBounds.bottom;
      const isOverPanel = panelRef.current?.contains(event.target);
      const isOverSettings = settingsRef.current?.contains(event.target);

      if (isOverTrigger || isOverPanel || isOverSettings) {
        window.clearTimeout(hideTimeout);
        setIsOpen(true);
      } else if (
        isOpen &&
        !panelRef.current?.contains(document.activeElement)
      ) {
        window.clearTimeout(hideTimeout);
        hideTimeout = window.setTimeout(() => {
          setIsOpen(false);
          setIsSettingsOpen(false);
        }, autoHideDelay);
      }
    };

    document.addEventListener("pointermove", handlePointerMove);
    return () => {
      window.clearTimeout(hideTimeout);
      document.removeEventListener("pointermove", handlePointerMove);
    };
  }, [isB1, isOpen, musicOn]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setIsOpen(false);
        setIsSettingsOpen(false);
        if (panelRef.current?.contains(document.activeElement)) {
          document.activeElement.blur();
        }
      }
    };

    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      if (isSettingsOpen) {
        setIsSettingsOpen(false);
        window.requestAnimationFrame(() =>
          settingsTriggerRef.current?.focus(),
        );
        return;
      }
      setIsOpen(false);
      setIsSettingsOpen(false);
      window.requestAnimationFrame(() => triggerRef.current?.focus());
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen, isSettingsOpen]);

  const openFromKeyboard = () => {
    setIsOpen(true);
    window.requestAnimationFrame(() => playbackControlRef.current?.focus());
  };

  const changeTrack = (offset) => {
    const nextIndex =
      (currentTrackIndex + offset + musicTracks.length) % musicTracks.length;
    setSelectedTrack(musicTracks[nextIndex]);
  };

  const getPlayerBounds = () => {
    const panelBounds = panelRef.current?.getBoundingClientRect();
    if (!panelBounds) return null;

    const settingsBounds = isSettingsOpen
      ? settingsRef.current?.getBoundingClientRect()
      : null;

    return settingsBounds
      ? {
          left: Math.min(panelBounds.left, settingsBounds.left),
          right: Math.max(panelBounds.right, settingsBounds.right),
          top: Math.min(panelBounds.top, settingsBounds.top),
          bottom: Math.max(panelBounds.bottom, settingsBounds.bottom),
        }
      : panelBounds;
  };

  const handleDragStart = (event) => {
    if (event.button !== 0 && event.pointerType !== "touch") return;
    if (
      event.currentTarget !== triggerRef.current &&
      event.target instanceof Element &&
      event.target.closest("button, input, select, a")
    ) {
      return;
    }
    const bounds = isOpen
      ? getPlayerBounds()
      : triggerRef.current?.getBoundingClientRect();
    if (!bounds) return;

    dragStartRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: dragOffsetRef.current.x,
      offsetY: dragOffsetRef.current.y,
      bounds,
      didMove: false,
    };
    suppressTriggerClickRef.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    rootRef.current?.classList.add("is-dragging");
    event.preventDefault();
  };

  const handleDragMove = (event) => {
    const start = dragStartRef.current;
    if (!start || start.pointerId !== event.pointerId) return;

    if (
      Math.abs(event.clientX - start.startX) > 4 ||
      Math.abs(event.clientY - start.startY) > 4
    ) {
      start.didMove = true;
    }

    const clampDelta = (delta, min, max) =>
      min <= max ? Math.min(max, Math.max(min, delta)) : (min + max) / 2;
    const deltaX = clampDelta(
      event.clientX - start.startX,
      12 - start.bounds.left,
      window.innerWidth - 12 - start.bounds.right,
    );
    const deltaY = clampDelta(
      event.clientY - start.startY,
      12 - start.bounds.top,
      window.innerHeight - 12 - start.bounds.bottom,
    );

    dragOffsetRef.current = {
      x: start.offsetX + deltaX,
      y: start.offsetY + deltaY,
    };
    rootRef.current?.style.setProperty(
      "--notch-drag-x",
      `${dragOffsetRef.current.x}px`,
    );
    rootRef.current?.style.setProperty(
      "--notch-drag-y",
      `${dragOffsetRef.current.y}px`,
    );
  };

  const handleDragEnd = (event) => {
    if (dragStartRef.current?.pointerId !== event.pointerId) return;
    const didMove = dragStartRef.current.didMove;
    dragStartRef.current = null;
    rootRef.current?.classList.remove("is-dragging");
    if (event.currentTarget === triggerRef.current && didMove) {
      suppressTriggerClickRef.current = true;
      window.setTimeout(() => {
        suppressTriggerClickRef.current = false;
      }, 0);
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleDragKeyDown = (event) => {
    const movement = {
      ArrowLeft: [-16, 0],
      ArrowRight: [16, 0],
      ArrowUp: [0, -16],
      ArrowDown: [0, 16],
    }[event.key];
    if (!movement) return;

    const bounds = getPlayerBounds();
    if (!bounds) return;
    const clampDelta = (delta, min, max) =>
      min <= max ? Math.min(max, Math.max(min, delta)) : (min + max) / 2;
    const deltaX = clampDelta(
      movement[0],
      12 - bounds.left,
      window.innerWidth - 12 - bounds.right,
    );
    const deltaY = clampDelta(
      movement[1],
      12 - bounds.top,
      window.innerHeight - 12 - bounds.bottom,
    );

    dragOffsetRef.current = {
      x: dragOffsetRef.current.x + deltaX,
      y: dragOffsetRef.current.y + deltaY,
    };
    rootRef.current?.style.setProperty(
      "--notch-drag-x",
      `${dragOffsetRef.current.x}px`,
    );
    rootRef.current?.style.setProperty(
      "--notch-drag-y",
      `${dragOffsetRef.current.y}px`,
    );
    event.preventDefault();
  };

  const closePlayer = () => {
    setIsOpen(false);
    setIsSettingsOpen(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const handleTriggerClick = (event) => {
    if (suppressTriggerClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      suppressTriggerClickRef.current = false;
      return;
    }
    openFromKeyboard();
  };

  return (
    <div
      ref={rootRef}
      className={`music-notch${isOpen ? " is-open" : ""}${isSettingsOpen ? " is-settings-open" : ""}${dockLyric ? " has-current-lyric" : ""}`}
    >
      <button
        ref={triggerRef}
        type="button"
        className="music-notch-trigger"
        aria-label={isOpen ? "Music player open" : "Open music player"}
        aria-expanded={isOpen}
        aria-controls="music-notch-panel"
        tabIndex={isOpen ? -1 : 0}
        onClick={handleTriggerClick}
        onPointerDown={isB1 && dockLyric ? handleDragStart : undefined}
        onPointerMove={isB1 && dockLyric ? handleDragMove : undefined}
        onPointerUp={isB1 && dockLyric ? handleDragEnd : undefined}
        onPointerCancel={isB1 && dockLyric ? handleDragEnd : undefined}
      >
        <span
          className={`music-notch-dock-content${dockLyric ? " has-lyric" : ""}`}
        >
          {dockLyric && (
            <span
              key={`${selectedTrack.fileName}-${dockLyric.start}-${activeLyricIndex}`}
              ref={dockLyricRef}
              className="music-notch-current-lyric"
            >
              {dockLyric.text}
            </span>
          )}
          <span
            className={`music-notch-equalizer${musicOn && !isMuted ? " is-playing" : ""}`}
            aria-hidden="true"
          >
            <i />
            <i />
            <i />
          </span>
        </span>
      </button>

      <section
        ref={panelRef}
        id="music-notch-panel"
        className={`music-notch-panel${isB1 ? " music-notch-panel-b1" : ""}`}
        aria-label="Music player"
        aria-hidden={!isOpen}
        inert={!isOpen}
        onPointerDown={isB1 ? handleDragStart : undefined}
        onPointerMove={isB1 ? handleDragMove : undefined}
        onPointerUp={isB1 ? handleDragEnd : undefined}
        onPointerCancel={isB1 ? handleDragEnd : undefined}
      >
        {isB1 ? (
          <div className="music-notch-content music-notch-b1-content">
            <header className="music-notch-b1-header">
              <div
                className="music-notch-track music-notch-drag-handle"
                tabIndex={0}
                role="group"
                aria-label="Move music player; use arrow keys to reposition"
                onKeyDown={handleDragKeyDown}
              >
                <img
                  className="music-notch-art"
                  src={selectedTrack.cover}
                  alt=""
                  aria-hidden="true"
                />
                <div className="music-notch-track-copy">
                  <strong title={selectedTrack.title}>
                    {selectedTrack.title}
                  </strong>
                  <span title={selectedTrack.artist}>
                    {selectedTrack.artist}
                  </span>
                </div>
              </div>

              <div className="music-notch-b1-actions">
                <button
                  type="button"
                  aria-label="Previous track"
                  onClick={() => changeTrack(-1)}
                >
                  <SkipBack size={15} fill="currentColor" />
                </button>
                <button
                  ref={playbackControlRef}
                  type="button"
                  aria-label={musicOn ? "Pause music" : "Play music"}
                  onClick={() =>
                    musicOn ? setMusicOn(false) : void startMusic()
                  }
                >
                  {musicOn ? (
                    <Pause size={17} fill="currentColor" />
                  ) : (
                    <Play size={17} fill="currentColor" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Next track"
                  onClick={() => changeTrack(1)}
                >
                  <SkipForward size={15} fill="currentColor" />
                </button>
                <button
                  ref={settingsTriggerRef}
                  type="button"
                  className="music-notch-b1-settings-trigger"
                  aria-label={
                    isSettingsOpen
                      ? "Close playback settings"
                      : "Open playback settings"
                  }
                  aria-expanded={isSettingsOpen}
                  aria-controls="music-notch-settings"
                  onClick={() => setIsSettingsOpen((open) => !open)}
                >
                  <Settings2 size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Close music player"
                  onClick={closePlayer}
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </div>
            </header>

            <div className="music-notch-b1-lyrics" aria-live="polite">
              <div className="music-notch-lyrics-heading">
                <h2>Lyrics</h2>
                <span>
                  {lyricsStatus === "loading"
                    ? "LOADING"
                    : lyricsStatus === "ready"
                      ? "LIVE SYNC"
                      : lyricsStatus === "error"
                        ? "LOAD ERROR"
                        : "NOT AVAILABLE"}
                </span>
              </div>
              {lyrics.length ? (
                <div className="music-notch-lyric-lines">
                  {visibleLyrics.map((line, index) => {
                    const lyricIndex = firstVisibleLyric + index;
                    return (
                      <p
                        key={`${line.start}-${lyricIndex}`}
                        className={
                          lyricIndex === activeLyricIndex
                            ? "is-current"
                            : lyricIndex === activeLyricIndex + 1
                              ? "is-next"
                              : ""
                        }
                      >
                        {line.text}
                      </p>
                    );
                  })}
                </div>
              ) : (
                <div className="music-notch-lyrics-empty">
                  <Music2 size={18} aria-hidden="true" />
                  <p>
                    {lyricsStatus === "loading"
                      ? "Memuat lirik..."
                      : lyricsStatus === "error"
                        ? "Lirik gagal dimuat."
                        : "Lirik belum tersedia untuk lagu ini."}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="music-notch-content">
          <div className="music-notch-playback">
            <div className="music-notch-track">
              <img
                className="music-notch-art"
                src={selectedTrack.cover}
                alt=""
                aria-hidden="true"
              />
              <div className="music-notch-track-copy">
                <div className="music-notch-track-heading">
                  <strong title={selectedTrack.title}>
                    {selectedTrack.title}
                  </strong>
                  <label className="music-notch-track-picker">
                    <span className="sr-only">Choose a track</span>
                    <select
                      value={selectedTrack.fileName}
                      onChange={(event) => {
                        const nextTrack = musicTracks.find(
                          (track) => track.fileName === event.target.value,
                        );
                        if (nextTrack) setSelectedTrack(nextTrack);
                      }}
                      aria-label="Choose a music track"
                    >
                      {musicTracks.map((track) => (
                        <option key={track.fileName} value={track.fileName}>
                          {track.title} — {track.artist}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <span title={selectedTrack.artist}>{selectedTrack.artist}</span>
              </div>
            </div>

            <label className="music-notch-seek">
              <input
                type="range"
                min="0"
                max={duration || 0}
                step="0.1"
                value={Math.min(currentTime, duration)}
                disabled={duration <= 0}
                onChange={(event) => seekTo(Number(event.target.value))}
                aria-label="Seek music playback"
                aria-valuetext={`${formatMusicTime(currentTime)} of ${formatMusicTime(duration)}`}
                style={{ "--music-seek-progress": `${progress}%` }}
              />
              <span className="music-notch-times">
                <span>{formatMusicTime(currentTime)}</span>
                <span>{formatMusicTime(duration)}</span>
              </span>
            </label>

            <div className="music-notch-controls" aria-label="Playback controls">
              <button
                type="button"
                aria-label="Previous track"
                onClick={() => changeTrack(-1)}
              >
                <SkipBack size={16} fill="currentColor" />
              </button>
              <button
                ref={playbackControlRef}
                type="button"
                className="music-notch-play"
                aria-label={musicOn ? "Pause music" : "Play music"}
                onClick={() =>
                  musicOn ? setMusicOn(false) : void startMusic()
                }
              >
                {musicOn ? (
                  <Pause size={17} fill="currentColor" />
                ) : (
                  <Play size={17} fill="currentColor" />
                )}
              </button>
              <button
                type="button"
                aria-label="Next track"
                onClick={() => changeTrack(1)}
              >
                <SkipForward size={16} fill="currentColor" />
              </button>
              <button
                type="button"
                className="music-notch-mute"
                aria-label={isMuted ? "Unmute music" : "Mute music"}
                onClick={() => setIsMuted((muted) => !muted)}
              >
                {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
              </button>
              <label className="music-notch-volume">
                <span className="sr-only">Music volume</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={volume}
                  onChange={(event) => {
                    const nextVolume = Number(event.target.value);
                    setVolume(nextVolume);
                    setIsMuted(nextVolume === 0);
                  }}
                  aria-label="Music volume"
                  style={{ "--music-volume-progress": `${volume}%` }}
                />
              </label>
            </div>
          </div>

          <div className="music-notch-lyrics">
            <div className="music-notch-lyrics-heading">
              <h2>Lyrics</h2>
              <span>
                {lyricsStatus === "loading"
                  ? "LOADING"
                  : lyricsStatus === "ready"
                    ? "LIVE SYNC"
                    : lyricsStatus === "error"
                      ? "LOAD ERROR"
                      : "NOT AVAILABLE"}
              </span>
            </div>
            {lyrics.length ? (
              <div className="music-notch-lyric-lines">
                {visibleLyrics.map((line, index) => {
                  const lyricIndex = firstVisibleLyric + index;
                  return (
                    <p
                      key={`${line.start}-${lyricIndex}`}
                      className={
                        lyricIndex === activeLyricIndex
                          ? "is-current"
                          : lyricIndex === activeLyricIndex + 1
                            ? "is-next"
                            : ""
                      }
                    >
                      {line.text}
                    </p>
                  );
                })}
              </div>
            ) : (
              <div className="music-notch-lyrics-empty">
                <Music2 size={18} aria-hidden="true" />
                <p>
                  {lyricsStatus === "loading"
                    ? "Memuat lirik..."
                    : lyricsStatus === "error"
                      ? "Lirik gagal dimuat."
                      : "Lirik belum tersedia untuk lagu ini."}
                </p>
              </div>
            )}
          </div>
          </div>
        )}

        {isB1 && (
          <section
            ref={settingsRef}
            id="music-notch-settings"
            className={`music-notch-settings${isSettingsOpen ? " is-visible" : ""}`}
            aria-label="Playback settings"
            aria-hidden={!isSettingsOpen}
            inert={!isSettingsOpen}
          >
            <div className="music-notch-settings-heading">
              <h2>Playback settings</h2>
              <button
                type="button"
                aria-label="Close playback settings"
                onClick={() => setIsSettingsOpen(false)}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>

            <label className="music-notch-setting">
              <span className="music-notch-setting-label">
                <span>Duration</span>
                <span>{formatMusicTime(duration)}</span>
              </span>
              <input
                type="range"
                min="0"
                max={duration || 0}
                step="0.1"
                value={Math.min(currentTime, duration)}
                disabled={duration <= 0}
                onChange={(event) => seekTo(Number(event.target.value))}
                aria-label="Seek music playback"
                aria-valuetext={`${formatMusicTime(currentTime)} of ${formatMusicTime(duration)}`}
                style={{ "--music-seek-progress": `${progress}%` }}
              />
              <span className="music-notch-times">
                <span>{formatMusicTime(currentTime)}</span>
                <span>{formatMusicTime(duration)}</span>
              </span>
            </label>

            <label className="music-notch-setting">
              <span className="music-notch-setting-label">
                <span>Volume</span>
                <span>{volume}%</span>
              </span>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={volume}
                onChange={(event) => {
                  const nextVolume = Number(event.target.value);
                  setVolume(nextVolume);
                  setIsMuted(nextVolume === 0);
                }}
                aria-label="Music volume"
                style={{ "--music-volume-progress": `${volume}%` }}
              />
            </label>

            <label className="music-notch-track-picker">
              <span className="sr-only">Choose a track</span>
              <select
                value={selectedTrack.fileName}
                onChange={(event) => {
                  const nextTrack = musicTracks.find(
                    (track) => track.fileName === event.target.value,
                  );
                  if (nextTrack) setSelectedTrack(nextTrack);
                }}
                aria-label="Choose a music track"
              >
                {musicTracks.map((track) => (
                  <option key={track.fileName} value={track.fileName}>
                    {track.title} — {track.artist}
                  </option>
                ))}
              </select>
            </label>
          </section>
        )}
      </section>
    </div>
  );
}

export default MusicNotch;
