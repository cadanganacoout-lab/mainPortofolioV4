import { createContext, useContext, useEffect, useRef, useState } from "react";

export const musicTracks = [
  {
    title: "You are the Reason",
    artist: "Colum Scott",
    fileName: "Calum Scott - You Are The Reason (Official Video).mp3",
    cover: "/images/musiclog/youarethereason.jpg",
    lyricsFile: "/lyrics/youarethereason.lrc",
  },
  {
    title: "8 Letters",
    artist: "Why Don't We",
    fileName: "8 Letters - Why Don't We [Official Music Video].mp3",
    cover: "/images/musiclog/8letters.jpg",
    lyricsFile: "/lyrics/8letters.lrc",
  },
  {
    title: "Shape Of My Heart",
    artist: "Backstreet Boys",
    fileName:
      "Backstreet Boys - Shape Of My Heart (Official HD Video) [OT5msu-dap8].mp3",
    cover: "/images/musiclog/shapesofmyhearth.jpg",
    lyricsFile: "/lyrics/shapesofmyheart.lrc",
  },
  {
    title: "That Should Be Me",
    artist: "Justin Bieber",
    fileName: "Justin Bieber - That Should Be Me [Pr-fGuRIk3Q].mp3",
    cover: "/images/musiclog/thatshouldbeme.jpg",
    lyricsFile: "/lyrics/thatshouldbeme.lrc",
  },
  {
    title: "Soft",
    artist: "LANY",
    fileName: "LANY - Soft (Official Lyric Video)-trim.mp3",
    cover: "/images/musiclog/soft.jpg",
    lyricsFile: "/lyrics/soft.lrc",
  },
  {
    title: "Infinity",
    artist: "One Direction",
    fileName: "One Direction - Infinity (Audio) [JAERpGGh-wA].mp3",
    cover: "/images/musiclog/infinity.jpg",
    lyricsFile: "/lyrics/infinity.lrc",
  },
  {
    title: "Night Changes",
    artist: "One Direction",
    fileName: "One Direction - Night Changes [syFZfO_wfMQ].mp3",
    cover: "/images/musiclog/nightchanges.jpg",
    lyricsFile: "/lyrics/nightchanges.lrc",
  },
  {
    title: "About You",
    artist: "The 1975",
    fileName: "The 1975 - About You (Official) [tGv7CUutzqU].mp3",
    cover: "/images/musiclog/aboutyou.jpg",
    lyricsFile: "/lyrics/aboutyou.lrc",
  },
  {
    title: "Best Friend",
    artist: "Rex Orange County",
    fileName:
      "Rex Orange County - Best Friend (Official Audio) [OqBuXQLR4Y8].mp3",
    cover: "/images/musiclog/bestfriend.jpg",
    lyricsFile: "/lyrics/bestfriend.lrc",
  },
].map((track) => ({
  ...track,
  src: `/music/${encodeURIComponent(track.fileName)}`,
}));

const MusicPlayerContext = createContext(null);

export function MusicPlayerProvider({ children }) {
  const [musicOn, setMusicOn] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(50);
  const [selectedTrack, setSelectedTrack] = useState(musicTracks[0]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioAnalyser, setAudioAnalyser] = useState(null);
  const audioRef = useRef(null);
  const audioContextRef = useRef(null);

  const seekTo = (time) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(time) || !Number.isFinite(audio.duration)) {
      return;
    }

    const nextTime = Math.min(Math.max(time, 0), audio.duration);
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const startMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    const AudioContextConstructor =
      window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      setMusicOn(true);
      return;
    }

    try {
      let audioContext = audioContextRef.current;
      if (!audioContext) {
        audioContext = new AudioContextConstructor();
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyser.minDecibels = -96;
        analyser.maxDecibels = -28;
        analyser.smoothingTimeConstant = 0.52;

        const source = audioContext.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(audioContext.destination);

        audioContextRef.current = audioContext;
        setAudioAnalyser(analyser);
      }

      if (audioContext.state !== "running") {
        await audioContext.resume();
      }
      setMusicOn(true);
    } catch (error) {
      console.error("Failed to initialize audio playback analysis", error);
      setMusicOn(false);
    }
  };

  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
  }, [selectedTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume / 100;
    audio.muted = isMuted;

    if (musicOn) {
      audio.play().catch(() => setMusicOn(false));
    } else {
      audio.pause();
    }
  }, [isMuted, musicOn, selectedTrack, volume]);

  return (
    <MusicPlayerContext.Provider
      value={{
        currentTime,
        duration,
        audioAnalyser,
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
      }}
    >
      <audio
        ref={audioRef}
        src={selectedTrack.src}
        preload="metadata"
        onLoadedMetadata={(event) => {
          const audio = event.currentTarget;
          setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
          setCurrentTime(audio.currentTime);
        }}
        onDurationChange={(event) => {
          const audio = event.currentTarget;
          setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
        }}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onEnded={() => {
          setCurrentTime(0);
          setSelectedTrack((currentTrack) => {
            const currentIndex = musicTracks.findIndex(
              (track) => track.fileName === currentTrack.fileName,
            );
            return musicTracks[(currentIndex + 1) % musicTracks.length];
          });
        }}
      />
      {children}
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (!context) {
    throw new Error("useMusicPlayer must be used within a MusicPlayerProvider");
  }
  return context;
}
