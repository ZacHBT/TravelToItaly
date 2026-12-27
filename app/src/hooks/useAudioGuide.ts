import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ALL_AUDIO_URLS,
  AUDIO_VOICE_LABEL,
  getChapterAudioUrl,
  getPhraseAudioUrl,
} from '../data/audioManifest';
import { CITY_THEMES } from '../data/cities';
import { SIGHT_GUIDES } from '../data/guides';
import type { GuideChapter, SightGuide } from '../types/trip';

export interface ActiveAudioState {
  guideId: string;
  chapterIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  rate: number;
  mode: 'mp3' | 'tts';
}

export interface OfflineCacheStatus {
  cachedCount: number;
  totalCount: number;
  isDownloading: boolean;
}

const AUDIO_CACHE_NAME = 'italy-audio-v1';
const RATES = [0.85, 1.0, 1.2, 1.4];

export function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function useAudioGuide() {
  const [state, setState] = useState<ActiveAudioState | null>(null);
  const [offlineStatus, setOfflineStatus] = useState<OfflineCacheStatus>({
    cachedCount: 0,
    totalCount: ALL_AUDIO_URLS.length,
    isDownloading: false,
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const phraseAudioRef = useRef<HTMLAudioElement | null>(null);
  const rateRef = useRef(1.0);
  const stateRef = useRef<ActiveAudioState | null>(null);
  stateRef.current = state;

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const refreshCacheStatus = useCallback(async () => {
    if (typeof window === 'undefined' || !('caches' in window)) return;
    try {
      const cache = await window.caches.open(AUDIO_CACHE_NAME);
      const keys = await cache.keys();
      const cachedPaths = new Set(keys.map((r) => new URL(r.url).pathname));
      const matched = ALL_AUDIO_URLS.filter((u) => cachedPaths.has(u)).length;
      setOfflineStatus((prev) => ({
        ...prev,
        cachedCount: matched,
        totalCount: ALL_AUDIO_URLS.length,
      }));
    } catch {
      // ignore Cache API errors on restricted origins
    }
  }, []);

  useEffect(() => {
    void refreshCacheStatus();
  }, [refreshCacheStatus]);

  const downloadAllOfflineAudio = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('caches' in window)) return false;
    setOfflineStatus((prev) => ({ ...prev, isDownloading: true }));
    try {
      const cache = await window.caches.open(AUDIO_CACHE_NAME);
      let done = 0;
      for (const url of ALL_AUDIO_URLS) {
        const existing = await cache.match(url);
        if (!existing) {
          const resp = await fetch(url);
          if (resp.ok) {
            await cache.put(url, resp.clone());
          }
        }
        done += 1;
        setOfflineStatus({
          cachedCount: done,
          totalCount: ALL_AUDIO_URLS.length,
          isDownloading: true,
        });
      }
      setOfflineStatus({
        cachedCount: ALL_AUDIO_URLS.length,
        totalCount: ALL_AUDIO_URLS.length,
        isDownloading: false,
      });
      return true;
    } catch {
      setOfflineStatus((prev) => ({ ...prev, isDownloading: false }));
      await refreshCacheStatus();
      return false;
    }
  }, [refreshCacheStatus]);

  const fallbackSpeakTTS = useCallback(
    (guide: SightGuide, chapterIndex: number, rate: number) => {
      if (!speechSupported) return;
      const chapter = guide.chapters[chapterIndex];
      if (!chapter) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(
        `${guide.title}，${chapter.title}。${chapter.script}`
      );
      u.lang = 'zh-TW';
      u.rate = rate;
      u.onend = () => {
        if (chapterIndex + 1 < guide.chapters.length) {
          fallbackSpeakTTS(guide, chapterIndex + 1, rateRef.current);
        } else {
          setState((prev) => (prev ? { ...prev, isPlaying: false } : null));
        }
      };
      setState({
        guideId: guide.id,
        chapterIndex,
        isPlaying: true,
        isLoading: false,
        currentTime: 0,
        duration: 0,
        rate,
        mode: 'tts',
      });
      window.speechSynthesis.speak(u);
    },
    [speechSupported]
  );

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setState(null);
  }, [speechSupported]);

  const playChapter = useCallback(
    (guideId: string, chapterIndex: number, customRate?: number) => {
      const guide = SIGHT_GUIDES.find((g) => g.id === guideId);
      if (!guide || !guide.chapters[chapterIndex]) return;

      const rate = customRate ?? rateRef.current;
      rateRef.current = rate;

      if (speechSupported) window.speechSynthesis.cancel();
      if (phraseAudioRef.current) phraseAudioRef.current.pause();

      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.preload = 'auto';
      }

      const audioEl = audioRef.current;
      const chapter = guide.chapters[chapterIndex];
      const url = getChapterAudioUrl(chapter.id);

      setState({
        guideId,
        chapterIndex,
        isPlaying: true,
        isLoading: true,
        currentTime: 0,
        duration: 0,
        rate,
        mode: 'mp3',
      });

      audioEl.src = url;
      audioEl.playbackRate = rate;

      audioEl.onloadedmetadata = () => {
        setState((prev) =>
          prev && prev.guideId === guideId && prev.chapterIndex === chapterIndex
            ? { ...prev, duration: audioEl.duration || 0, isLoading: false }
            : prev
        );
      };

      audioEl.ontimeupdate = () => {
        setState((prev) =>
          prev && prev.guideId === guideId && prev.chapterIndex === chapterIndex
            ? {
                ...prev,
                currentTime: audioEl.currentTime || 0,
                duration: audioEl.duration || prev.duration,
                isLoading: false,
              }
            : prev
        );
      };

      audioEl.onended = () => {
        if (chapterIndex + 1 < guide.chapters.length) {
          playChapter(guideId, chapterIndex + 1, rateRef.current);
        } else {
          setState((prev) =>
            prev ? { ...prev, isPlaying: false, currentTime: prev.duration } : null
          );
        }
      };

      audioEl.onerror = () => {
        // Fallback cleanly to built-in speechSynthesis if offline and not yet cached
        fallbackSpeakTTS(guide, chapterIndex, rate);
      };

      // Cache this played track opportunistically for offline replay
      if ('caches' in window) {
        window.caches
          .open(AUDIO_CACHE_NAME)
          .then((cache) =>
            cache.match(url).then((hit) => {
              if (!hit) return cache.add(url).then(() => refreshCacheStatus());
            })
          )
          .catch(() => {});
      }

      // Lockscreen & headphone MediaSession controls
      if ('mediaSession' in navigator) {
        const cityTheme = CITY_THEMES[guide.cityId];
        navigator.mediaSession.metadata = new MediaMetadata({
          title: `${guide.title} · ${chapter.title}`,
          artist: AUDIO_VOICE_LABEL,
          album: `義大利蜜月導覽 · ${cityTheme.name}`,
        });
      }

      audioEl.play().catch(() => {
        setState((prev) => (prev ? { ...prev, isPlaying: false, isLoading: false } : null));
      });
    },
    [fallbackSpeakTTS, refreshCacheStatus, speechSupported]
  );

  const togglePlayPause = useCallback(() => {
    const curr = stateRef.current;
    if (!curr) return;

    if (curr.mode === 'tts' && speechSupported) {
      if (curr.isPlaying) {
        window.speechSynthesis.pause();
        setState({ ...curr, isPlaying: false });
      } else if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setState({ ...curr, isPlaying: true });
      } else {
        playChapter(curr.guideId, curr.chapterIndex, curr.rate);
      }
      return;
    }

    const audioEl = audioRef.current;
    if (!audioEl) return;

    if (curr.isPlaying) {
      audioEl.pause();
      setState({ ...curr, isPlaying: false });
    } else {
      audioEl.play().then(
        () => setState({ ...curr, isPlaying: true }),
        () => setState({ ...curr, isPlaying: false })
      );
    }
  }, [playChapter, speechSupported]);

  const seek = useCallback((seconds: number) => {
    const audioEl = audioRef.current;
    const curr = stateRef.current;
    if (!audioEl || !curr || curr.mode !== 'mp3') return;
    const clamped = Math.max(0, Math.min(seconds, audioEl.duration || curr.duration || 0));
    audioEl.currentTime = clamped;
    setState({ ...curr, currentTime: clamped });
  }, []);

  const skipBy = useCallback(
    (deltaSeconds: number) => {
      const curr = stateRef.current;
      if (!curr || curr.mode !== 'mp3') return;
      seek(curr.currentTime + deltaSeconds);
    },
    [seek]
  );

  const cycleRate = useCallback(() => {
    const nextIdx = (RATES.indexOf(rateRef.current) + 1) % RATES.length;
    const nextRate = RATES[nextIdx];
    rateRef.current = nextRate;
    const curr = stateRef.current;
    if (curr) {
      if (curr.mode === 'mp3' && audioRef.current) {
        audioRef.current.playbackRate = nextRate;
        setState({ ...curr, rate: nextRate });
      } else if (curr.isPlaying) {
        playChapter(curr.guideId, curr.chapterIndex, nextRate);
      } else {
        setState({ ...curr, rate: nextRate });
      }
    }
    return nextRate;
  }, [playChapter]);

  const nextChapter = useCallback(() => {
    const curr = stateRef.current;
    if (!curr) return;
    const guide = SIGHT_GUIDES.find((g) => g.id === curr.guideId);
    if (!guide) return;
    if (curr.chapterIndex + 1 < guide.chapters.length) {
      playChapter(curr.guideId, curr.chapterIndex + 1);
    }
  }, [playChapter]);

  const prevChapter = useCallback(() => {
    const curr = stateRef.current;
    if (!curr) return;
    if (curr.chapterIndex > 0) {
      playChapter(curr.guideId, curr.chapterIndex - 1);
    }
  }, [playChapter]);

  // Wire MediaSession hardware controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    navigator.mediaSession.setActionHandler('play', () => togglePlayPause());
    navigator.mediaSession.setActionHandler('pause', () => togglePlayPause());
    navigator.mediaSession.setActionHandler('nexttrack', () => nextChapter());
    navigator.mediaSession.setActionHandler('previoustrack', () => prevChapter());
  }, [nextChapter, prevChapter, togglePlayPause]);

  const speakPhrase = useCallback(
    (phraseId: string, text: string, lang: 'it-IT' | 'en-US' = 'it-IT') => {
      if (audioRef.current) {
        audioRef.current.pause();
        setState((prev) => (prev ? { ...prev, isPlaying: false } : null));
      }
      if (speechSupported) window.speechSynthesis.cancel();

      if (!phraseAudioRef.current) {
        phraseAudioRef.current = new Audio();
      }
      const el = phraseAudioRef.current;
      el.src = getPhraseAudioUrl(phraseId);
      el.onerror = () => {
        if (!speechSupported) return;
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang;
        u.rate = 0.92;
        window.speechSynthesis.speak(u);
      };
      el.play().catch(() => {});
    },
    [speechSupported]
  );

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      phraseAudioRef.current?.pause();
      if (speechSupported) window.speechSynthesis.cancel();
    };
  }, [speechSupported]);

  const activeGuide: SightGuide | undefined = state
    ? SIGHT_GUIDES.find((g) => g.id === state.guideId)
    : undefined;
  const activeChapter: GuideChapter | undefined =
    activeGuide && state ? activeGuide.chapters[state.chapterIndex] : undefined;

  return {
    supported: true,
    state,
    activeGuide,
    activeChapter,
    offlineStatus,
    downloadAllOfflineAudio,
    playChapter,
    togglePlayPause,
    seek,
    skipBy,
    stop,
    nextChapter,
    prevChapter,
    cycleRate,
    speakPhrase,
  };
}
