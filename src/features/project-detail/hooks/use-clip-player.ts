import { useCallback, useEffect, useRef, useState } from "react";

const PLAYBACK_ERROR_MESSAGE = "Video tidak dapat diputar. Coba lagi.";
const FULLSCREEN_ERROR_MESSAGE =
  "Mode layar penuh tidak tersedia di browser ini.";
const CONTROLS_HIDE_DELAY_MS = 3000;

interface UseClipPlayerOptions {
  fallbackDurationSeconds: number;
  isActive: boolean;
  onPlaybackStart?: () => void;
  onPlaybackEnd?: () => void;
}

function clampTime(value: number, duration: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(Math.max(value, 0), Math.max(duration, 0));
}

function getVideoDuration(
  video: HTMLVideoElement,
  fallbackDurationSeconds: number,
): number {
  if (Number.isFinite(video.duration) && video.duration > 0) {
    return video.duration;
  }

  return Number.isFinite(fallbackDurationSeconds)
    ? Math.max(0, fallbackDurationSeconds)
    : 0;
}

export function useClipPlayer({
  fallbackDurationSeconds,
  isActive,
  onPlaybackStart,
  onPlaybackEnd,
}: UseClipPlayerOptions) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [scrubTime, setScrubTime] = useState<number | null>(null);
  const [duration, setDuration] = useState(() =>
    Number.isFinite(fallbackDurationSeconds)
      ? Math.max(0, fallbackDurationSeconds)
      : 0,
  );
  const [canSeek, setCanSeek] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [areControlsVisible, setAreControlsVisible] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hideControlsTimeoutRef = useRef<number | null>(null);

  const clearHideControlsTimeout = useCallback(() => {
    if (hideControlsTimeoutRef.current !== null) {
      window.clearTimeout(hideControlsTimeoutRef.current);
      hideControlsTimeoutRef.current = null;
    }
  }, []);

  const scheduleHideControls = useCallback(() => {
    clearHideControlsTimeout();

    if (
      !isFullscreen ||
      !isPlaying ||
      scrubTime !== null ||
      errorMessage !== null
    ) {
      return;
    }

    hideControlsTimeoutRef.current = window.setTimeout(() => {
      hideControlsTimeoutRef.current = null;

      const activeElement = document.activeElement;

      if (
        activeElement instanceof HTMLElement &&
        activeElement.matches(":focus-visible") &&
        containerRef.current?.contains(activeElement)
      ) {
        return;
      }

      setAreControlsVisible(false);
    }, CONTROLS_HIDE_DELAY_MS);
  }, [
    clearHideControlsTimeout,
    errorMessage,
    isFullscreen,
    isPlaying,
    scrubTime,
  ]);

  const showControls = useCallback(() => {
    setAreControlsVisible(true);
    scheduleHideControls();
  }, [scheduleHideControls]);

  useEffect(() => {
    if (
      !isFullscreen ||
      !isPlaying ||
      scrubTime !== null ||
      errorMessage !== null
    ) {
      clearHideControlsTimeout();
      return;
    }

    scheduleHideControls();

    return clearHideControlsTimeout;
  }, [
    clearHideControlsTimeout,
    errorMessage,
    isFullscreen,
    isPlaying,
    scheduleHideControls,
    scrubTime,
  ]);

  const syncDuration = useCallback(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    const hasFiniteDuration =
      Number.isFinite(video.duration) && video.duration > 0;

    setDuration(getVideoDuration(video, fallbackDurationSeconds));
    setCanSeek(hasFiniteDuration);
  }, [fallbackDurationSeconds]);

  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    syncDuration();
    setCurrentTime(video.currentTime);
    setErrorMessage(null);
  }, [syncDuration]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;

    if (video) {
      setCurrentTime(video.currentTime);
    }
  }, []);

  const handleSeeked = useCallback(() => {
    const video = videoRef.current;

    if (video) {
      setCurrentTime(video.currentTime);
    }
  }, []);

  const handlePlay = useCallback(() => {
    setIsPlaying(true);
    setAreControlsVisible(true);
    setErrorMessage(null);
  }, []);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
    setAreControlsVisible(true);
    onPlaybackEnd?.();
  }, [onPlaybackEnd]);

  const handleEnded = useCallback(() => {
    setIsPlaying(false);
    setAreControlsVisible(true);
    onPlaybackEnd?.();
  }, [onPlaybackEnd]);

  const handleError = useCallback(() => {
    setIsPlaying(false);
    setAreControlsVisible(true);
    onPlaybackEnd?.();
    setErrorMessage(PLAYBACK_ERROR_MESSAGE);
  }, [onPlaybackEnd]);

  useEffect(() => {
    if (isActive) {
      return;
    }

    const video = videoRef.current;

    if (video && !video.paused) {
      video.pause();
    }
  }, [isActive]);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
      setAreControlsVisible(true);
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    setErrorMessage(null);

    if (!video.paused && !video.ended) {
      video.pause();
      return;
    }

    onPlaybackStart?.();

    void video.play().catch((error: unknown) => {
      setIsPlaying(false);
      onPlaybackEnd?.();

      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      setErrorMessage(PLAYBACK_ERROR_MESSAGE);
    });
  }, [onPlaybackEnd, onPlaybackStart]);

  const beginScrub = useCallback(() => {
    const video = videoRef.current;

    if (!video || !canSeek) {
      return;
    }

    setAreControlsVisible(true);
    setScrubTime(clampTime(video.currentTime, duration));
  }, [canSeek, duration]);

  const seekTo = useCallback(
    (value: number) => {
      const video = videoRef.current;

      if (!video || !canSeek) {
        return;
      }

      const nextTime = clampTime(value, duration);

      setScrubTime(nextTime);
      setCurrentTime(nextTime);

      if (Math.abs(video.currentTime - nextTime) > 0.01) {
        video.currentTime = nextTime;
      }
    },
    [canSeek, duration],
  );

  const endScrub = useCallback(() => {
    const video = videoRef.current;

    if (video) {
      setCurrentTime(video.currentTime);
    }

    setScrubTime(null);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    setErrorMessage(null);

    async function updateFullscreen() {
      if (!container) {
        return;
      }

      try {
        if (document.fullscreenElement === container) {
          await document.exitFullscreen();
          return;
        }

        if (
          typeof container.requestFullscreen !== "function" ||
          document.fullscreenEnabled === false
        ) {
          setErrorMessage(FULLSCREEN_ERROR_MESSAGE);
          return;
        }

        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }

        await container.requestFullscreen();
      } catch {
        setErrorMessage(FULLSCREEN_ERROR_MESSAGE);
      }
    }

    void updateFullscreen();
  }, []);

  const displayedTime = scrubTime ?? currentTime;
  const progressPercent =
    duration > 0
      ? Math.min(100, Math.max(0, (displayedTime / duration) * 100))
      : 0;

  return {
    containerRef,
    videoRef,
    isPlaying,
    currentTime: displayedTime,
    duration,
    progressPercent,
    canSeek,
    isFullscreen,
    areControlsVisible,
    errorMessage,
    showControls,
    togglePlay,
    beginScrub,
    seekTo,
    endScrub,
    toggleFullscreen,
    videoHandlers: {
      onLoadedMetadata: handleLoadedMetadata,
      onDurationChange: syncDuration,
      onTimeUpdate: handleTimeUpdate,
      onSeeked: handleSeeked,
      onPlay: handlePlay,
      onPause: handlePause,
      onEnded: handleEnded,
      onError: handleError,
    },
  };
}
