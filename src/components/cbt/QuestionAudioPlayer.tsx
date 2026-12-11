import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  Square,
  Loader2,
  Headphones,
  CheckCircle2,
  User,
  Zap,
  AlertCircle,
} from 'lucide-react';
import { Question } from '@/src/types/cbt.ts';
import {
  StudioVoiceCharacter,
  AudioReadScope,
  DEFAULT_VOICE_CHARACTER,
  VOICE_OPTIONS,
  studioNeuralAudioCache,
  findArdiIndonesianVoice,
  speakClientArdiVoice,
  createAudioBlobUrl,
  convertLatexToIndonesianSpeech,
  buildQuestionSpeechScript,
  getQuestionAudioCacheKey,
  isQuestionAudioCached,
  getCachedQuestionAudioUrl,
  prefetchQuestionAudio,
  isFemaleVoice,
} from '@/src/lib/audioPrefetch.ts';

// Re-export helpers so existing imports across components remain 100% compatible
export {
  convertLatexToIndonesianSpeech,
  createAudioBlobUrl,
  buildQuestionSpeechScript,
  studioNeuralAudioCache,
  getQuestionAudioCacheKey,
  isQuestionAudioCached,
  getCachedQuestionAudioUrl,
  prefetchQuestionAudio,
  findArdiIndonesianVoice,
  speakClientArdiVoice,
  isFemaleVoice,
  DEFAULT_VOICE_CHARACTER,
  VOICE_OPTIONS,
};
export type { StudioVoiceCharacter, AudioReadScope };

interface QuestionAudioPlayerProps {
  question: Question;
  questionNumber: number;
  nextQuestion?: Question;
  nextQuestionNumber?: number;
  isOfflineMode?: boolean;
  autoReadOnQuestionChange?: boolean;
  onToggleAutoRead?: (enabled: boolean) => void;
  isAudioActive?: boolean;
  onAudioActiveChange?: (active: boolean) => void;
}

export const QuestionAudioPlayer: React.FC<QuestionAudioPlayerProps> = ({
  question,
  questionNumber,
  nextQuestion,
  nextQuestionNumber,
  isOfflineMode = false,
  autoReadOnQuestionChange = false,
  onToggleAutoRead,
  isAudioActive = false,
  onAudioActiveChange,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [readScope, setReadScope] = useState<AudioReadScope>('ALL');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 111008 - ardi-🇮🇩 indonesia male as the default voice on client
  const [voiceCharacter, setVoiceCharacter] = useState<StudioVoiceCharacter>(DEFAULT_VOICE_CHARACTER);
  const [autoRead, setAutoRead] = useState<boolean>(false);

  // Background pre-fetching status for next question (Soal ke-N+1)
  const [nextPrefetchStatus, setNextPrefetchStatus] = useState<'idle' | 'loading' | 'ready' | 'none'>('none');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechCancellationRef = useRef<{ cancel: () => void } | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const lastQuestionIdRef = useRef<string | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    // Pre-warm client voices on mount
    findArdiIndonesianVoice();

    return () => {
      isMountedRef.current = false;
      handleStop();
    };
  }, []);

  // Sync external autoReadOnQuestionChange prop (defaults to false)
  useEffect(() => {
    setAutoRead(Boolean(autoReadOnQuestionChange));
  }, [autoReadOnQuestionChange]);

  const buildSpeechScript = useCallback((): string => {
    return buildQuestionSpeechScript(question, questionNumber, readScope);
  }, [question, questionNumber, readScope]);

  // Cleanly stops all active audio (HTML5 Audio and Web Speech synthesis)
  const handleStop = useCallback(() => {
    if (speechCancellationRef.current) {
      speechCancellationRef.current.cancel();
      speechCancellationRef.current = null;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Silent catch
      }
    }

    setIsPlaying(false);
    setIsLoading(false);
    setErrorMessage(null);
    if (onAudioActiveChange) onAudioActiveChange(false);
  }, [onAudioActiveChange]);

  // Pre-fetching script for NEXT question (Soal ke-N+1)
  useEffect(() => {
    if (!nextQuestion || !nextQuestion.id) {
      setNextPrefetchStatus('none');
      return;
    }

    const nextNum = nextQuestionNumber || questionNumber + 1;

    // Check if next question is already ready in memory
    if (isQuestionAudioCached(nextQuestion.id, voiceCharacter, readScope)) {
      setNextPrefetchStatus('ready');
      return;
    }

    setNextPrefetchStatus('loading');

    const timer = setTimeout(() => {
      prefetchQuestionAudio(nextQuestion, nextNum, voiceCharacter, readScope)
        .then((res) => {
          if (isMountedRef.current) {
            if (res) {
              setNextPrefetchStatus('ready');
            } else {
              setNextPrefetchStatus('idle');
            }
          }
        })
        .catch(() => {
          if (isMountedRef.current) {
            setNextPrefetchStatus('idle');
          }
        });
    }, 200);

    return () => clearTimeout(timer);
  }, [nextQuestion?.id, nextQuestionNumber, questionNumber, voiceCharacter, readScope]);

  // Pre-fetch current question audio immediately on mount if not yet cached
  useEffect(() => {
    if (question && question.id) {
      if (!isQuestionAudioCached(question.id, voiceCharacter, readScope)) {
        prefetchQuestionAudio(question, questionNumber, voiceCharacter, readScope).catch(() => {});
      }
    }
  }, [question?.id, questionNumber, voiceCharacter, readScope]);

  // Secondary fallback: Client-Side Web Speech API if offline or disconnected
  const playWithArdiVoice = useCallback(
    (scriptText: string) => {
      handleStop();
      setIsLoading(false);
      setIsPlaying(true);
      if (onAudioActiveChange) onAudioActiveChange(true);

      speechCancellationRef.current = speakClientArdiVoice(scriptText, {
        playbackSpeed,
        onStart: () => {
          if (isMountedRef.current) {
            setIsPlaying(true);
            setIsLoading(false);
            if (onAudioActiveChange) onAudioActiveChange(true);
          }
        },
        onEnd: () => {
          if (isMountedRef.current) {
            setIsPlaying(false);
            if (onAudioActiveChange) onAudioActiveChange(false);
          }
        },
        onError: (err) => {
          console.warn('Speech synthesis fallback error:', err);
          if (isMountedRef.current) {
            setIsPlaying(false);
            setIsLoading(false);
            if (onAudioActiveChange) onAudioActiveChange(false);
          }
        },
      });
    },
    [handleStop, playbackSpeed, onAudioActiveChange]
  );

  // Plays authentic MP3 audio blob generated by TTSMaker 111008 - Ardi neural engine
  const playAudioUrl = useCallback(
    (audioUrl: string, fallbackScript: string) => {
      console.log(`[AudioPlayer] Assigning Ardi (111008) Blob URL to HTML5 Audio element: ${audioUrl}`);
      handleStop();
      try {
        const audio = new Audio(audioUrl);
        audio.playbackRate = playbackSpeed;
        audio.onended = () => {
          console.log(`[AudioPlayer EVENT: onended] Playback completed for Blob URL (${audioUrl})`);
          if (isMountedRef.current) {
            setIsPlaying(false);
            if (onAudioActiveChange) onAudioActiveChange(false);
          }
        };
        audio.onerror = (e) => {
          console.warn('[AudioPlayer ERROR] Audio playback error on Blob URL, falling back:', e);
          if (isMountedRef.current) {
            playWithArdiVoice(fallbackScript);
          }
        };

        audioRef.current = audio;
        console.log(`[AudioPlayer] Triggering .play() on Audio element...`);
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              console.log(`[AudioPlayer PROMISE RESOLVED] Immediate playback active for Ardi (111008) Blob URL`);
              if (isMountedRef.current) {
                setIsLoading(false);
                setIsPlaying(true);
                if (onAudioActiveChange) onAudioActiveChange(true);
              }
            })
            .catch((err) => {
              console.warn('[AudioPlayer PROMISE REJECTED]:', err);
              if (isMountedRef.current) {
                playWithArdiVoice(fallbackScript);
              }
            });
        }
      } catch (err) {
        console.warn('[AudioPlayer EXCEPTION] Audio construction error:', err);
        playWithArdiVoice(fallbackScript);
      }
    },
    [handleStop, playbackSpeed, onAudioActiveChange, playWithArdiVoice]
  );

  // Play function ensuring 100% authentic Human Neural Guru Bahasa Indonesia audio
  const handlePlay = useCallback(async () => {
    if (isPlaying) {
      handleStop();
      return;
    }

    setErrorMessage(null);
    const script = buildSpeechScript();

    // 1. Instant Play: Check if Studio Human Neural audio blob is already cached in memory
    const cachedAudio = getCachedQuestionAudioUrl(question.id, voiceCharacter, readScope);
    if (cachedAudio && !cachedAudio.startsWith('client-tts:')) {
      playAudioUrl(cachedAudio, script);
      return;
    }

    // 2. Fetch or await in-flight Studio Human Neural Guru Bahasa Indonesia MP3
    if (isOfflineMode) {
      playWithArdiVoice(script);
      return;
    }

    setIsLoading(true);
    try {
      const neuralAudioUrl = await prefetchQuestionAudio(
        question,
        questionNumber,
        voiceCharacter,
        readScope
      );
      if (!isMountedRef.current) return;

      if (neuralAudioUrl) {
        playAudioUrl(neuralAudioUrl, script);
      } else {
        setIsLoading(false);
        playWithArdiVoice(script);
      }
    } catch {
      if (isMountedRef.current) {
        setIsLoading(false);
        playWithArdiVoice(script);
      }
    }
  }, [
    isPlaying,
    isOfflineMode,
    voiceCharacter,
    question,
    questionNumber,
    readScope,
    buildSpeechScript,
    handleStop,
    playAudioUrl,
    playWithArdiVoice,
  ]);

  // Whenever question ID changes (e.g. user clicked Selanjutnya, Sebelumnya, or question palette):
  useEffect(() => {
    if (lastQuestionIdRef.current !== question.id) {
      lastQuestionIdRef.current = question.id;

      // Cleanly stop any ongoing audio when changing questions
      handleStop();

      // HILANGKAN AUTO BACA:
      // Suara TIDAK otomatis jalan saat pindah soal jika tombol baca tidak diklik.
      // Audio hanya berputar saat pengguna menekan tombol "Dengarkan".
    }
  }, [question.id, handleStop]);

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  };

  const handleToggleAutoReadMode = () => {
    const nextVal = !autoRead;
    setAutoRead(nextVal);
    if (onToggleAutoRead) {
      onToggleAutoRead(nextVal);
    }
    if (nextVal) {
      setTimeout(() => {
        if (isMountedRef.current) {
          handlePlay();
        }
      }, 60);
    } else {
      handleStop();
    }
  };

  // Sampel suara Pencerita Manusia Studio (Bercerita Langsung ke Penonton)
  const handlePlaySampleIndigoHD = useCallback(() => {
    handleStop();
    const isMale = voiceCharacter === '111008-Ardi' || voiceCharacter === 'Puck';
    const sampleText = isMale
      ? 'Halo teman-teman semua, selamat datang ya. Di sini saya akan menemani kalian menyimak setiap cerita dan pertanyaan ujian dengan santai, hangat, dan jelas. Yuk, kita perhatikan alur ceritanya bersama-sama.'
      : 'Halo teman-teman semua, senang sekali bisa menemani kalian hari ini. Kita akan menyimak setiap soal seperti sedang mendengarkan cerita bersama-sama ya. Dengarkan baik-baik dan tetap tenang.';

    setIsLoading(true);
    fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: sampleText,
        voice: voiceCharacter,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!isMountedRef.current) return;
        if (data.audioData) {
          const url = createAudioBlobUrl(data.audioData, data.mimeType || 'audio/mp3');
          playAudioUrl(url, sampleText);
        } else {
          setIsLoading(false);
          playWithArdiVoice(sampleText);
        }
      })
      .catch(() => {
        if (isMountedRef.current) {
          setIsLoading(false);
          playWithArdiVoice(sampleText);
        }
      });
  }, [handleStop, playAudioUrl, playWithArdiVoice, voiceCharacter]);

  const effectiveNextNumber = nextQuestionNumber || questionNumber + 1;
  const activeVoiceLabel =
    voiceCharacter === '2761-Indigo'
      ? 'Ibu Gadis (Pencerita Manusia Studio • Bercerita Langsung)'
      : voiceCharacter === '111008-Ardi'
      ? 'Pak Ardi (Pencerita Manusia Studio • Bercerita Langsung)'
      : 'Pak Budi (Pencerita Studio • Bercerita Langsung)';

  return (
    <div className="bg-slate-900/95 border-2 border-indigo-500/40 rounded-2xl p-3 md:p-4 mb-4 shadow-xl text-xs relative overflow-hidden">
      {/* Top Bar: Title, Guru Bahasa Default Badge, Pre-fetch Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center text-indigo-400 shrink-0">
            <Headphones className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-white text-xs md:text-sm">
                Pembaca Soal — Suara Pencerita Manusia (Storytelling Studio)
              </span>
              <span className="hidden text-[10px] px-2 py-0.5 rounded-full font-bold items-center gap-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                <Volume2 className="w-3 h-3 text-emerald-400" />
                {activeVoiceLabel}
              </span>

              {/* Pre-fetching Status Badge for Next Question (Soal ke-N+1) */}
              {nextQuestion && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold flex items-center gap-1 border transition-all ${
                    nextPrefetchStatus === 'ready'
                      ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300 shadow-sm shadow-emerald-950'
                      : nextPrefetchStatus === 'loading'
                      ? 'bg-sky-950/70 border-sky-500/50 text-sky-300'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                  title={`Audio soal nomor ${effectiveNextNumber} telah disiapkan di latar belakang agar langsung berbunyi tanpa jeda saat tombol Dengarkan diklik.`}
                >
                  {nextPrefetchStatus === 'ready' ? (
                    <>
                      <Zap className="w-3 h-3 text-emerald-400 fill-emerald-400" />
                      <span>Audio Soal #{effectiveNextNumber} Siap</span>
                    </>
                  ) : nextPrefetchStatus === 'loading' ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin text-sky-400" />
                      <span>Menyiapkan Soal #{effectiveNextNumber}...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3 h-3 text-slate-400" />
                      <span>Soal #{effectiveNextNumber} Siap</span>
                    </>
                  )}
                </span>
              )}
            </div>
            <p className="hidden text-[11px] text-slate-400">
              Intonasi asli manusia seorang Guru Bahasa Indonesia: artikulasi tegas, suara jernih, ejaan EYD V akurat, dan tempo tenang tidak terburu-buru.
            </p>
          </div>
        </div>

        {/* Voice Selector, Sample Voice Button & Manual Mode Badge */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Tombol Pemutar Sampel Suara Guru Bahasa HD (Disembunyikan sesuai permintaan) */}
          <button
            type="button"
            onClick={handlePlaySampleIndigoHD}
            className="hidden px-2.5 py-1 rounded-xl text-[11px] font-bold bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/50 items-center gap-1.5 cursor-pointer transition shadow-sm"
            title="Dengarkan contoh suara asli Guru Bahasa Indonesia (Tegas, Jernih, & Manusiawi)"
          >
            <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Tes Suara Guru Bahasa</span>
          </button>

          {/* Voice Character Selection (Disembunyikan sesuai permintaan) */}
          <div className="hidden items-center gap-1.5 bg-slate-950 px-2 py-1 rounded-xl border border-indigo-500/40 text-[11px]">
            <User className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <select
              value={voiceCharacter}
              onChange={(e) => {
                handleStop();
                setVoiceCharacter(e.target.value as StudioVoiceCharacter);
              }}
              className="bg-transparent text-indigo-200 font-semibold outline-none cursor-pointer pr-1"
            >
              {VOICE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id} className="bg-slate-900 text-slate-100">
                  {opt.label} {opt.isDefault ? '(Default)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Mode Manual Indicator: Auto-baca dinonaktifkan */}
          <div
            className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-slate-950/80 border border-slate-800 text-slate-300 flex items-center gap-1.5"
            title="Suara tidak otomatis jalan. Tekan tombol Dengarkan saat ingin mendengarkan pembacaan naskah soal."
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Mode Manual (Klik untuk Memutar)</span>
          </div>
        </div>
      </div>

      {/* Error notification banner if any */}
      {errorMessage && (
        <div className="mt-2.5 px-3 py-1.5 rounded-xl bg-rose-950/40 border border-rose-500/40 flex items-center gap-2 text-rose-300 text-[11px]">
          <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Playback Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3">
        {/* Read Scope Selector */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400">Bagian Soal:</span>
          <select
            value={readScope}
            onChange={(e) => {
              handleStop();
              setReadScope(e.target.value as AudioReadScope);
            }}
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-2.5 py-1.5 outline-none cursor-pointer"
          >
            <option value="ALL">Baca Soal + Opsi A-D</option>
            <option value="QUESTION_ONLY">Hanya Baca Teks Soal</option>
            <option value="OPTIONS_ONLY">Hanya Baca Opsi A-D</option>
          </select>
        </div>

        {/* Speed and Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Speed Selector */}
          <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-xl border border-slate-800">
            {[0.8, 1.0, 1.25].map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => handleSpeedChange(spd)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                  playbackSpeed === spd
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          {/* Stop Button */}
          {isPlaying && (
            <button
              type="button"
              onClick={handleStop}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
              title="Hentikan Audio"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          )}

          {/* Main Play / Pause Button */}
          <button
            type="button"
            onClick={handlePlay}
            disabled={isLoading}
            className={`px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 transition cursor-pointer shadow-md ${
              isLoading
                ? 'bg-indigo-950 border border-indigo-700 text-indigo-300 cursor-wait'
                : isPlaying
                ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-950/40'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-950/40'
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                <span>Memuat Suara...</span>
              </>
            ) : isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Jeda Suara</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>
                  Dengarkan Soal No. {questionNumber}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Indikator Status Kejernihan Audio & Real Human Prosody (Disembunyikan sesuai permintaan) */}
      <div className="hidden items-center gap-2 mt-2.5 pt-2 border-t border-slate-800/80 text-[10.5px] text-slate-300 flex-wrap justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="font-semibold text-emerald-300">Status Kejernihan Audio:</span>
          <span className="text-slate-200 font-medium">Suara Manusia Neural 24kHz HD (Guru Bahasa Indonesia • Tegas, Jernih & Ejaan EYD Baku)</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400 font-mono text-[10px]">
          <span>Karakter: {activeVoiceLabel}</span>
          <span>•</span>
          <span>Artikulasi: Tegas & Manusiawi</span>
        </div>
      </div>

      {/* Visual Audio Waveform Animation when playing */}
      {isPlaying && (
        <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-indigo-300">
          <div className="flex items-center gap-2 truncate">
            <Volume2 className="w-4 h-4 animate-pulse text-emerald-400 shrink-0" />
            <span className="font-semibold text-white truncate">
              Membacakan Soal No. {questionNumber} — {activeVoiceLabel} ({playbackSpeed}x)...
            </span>
          </div>

          {/* Equalizer Wave Bars */}
          <div className="flex items-center gap-1 h-3.5 shrink-0 ml-2">
            <span className="w-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s] h-3.5" />
            <span className="w-1 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s] h-2.5" />
            <span className="w-1 bg-emerald-400 rounded-full animate-bounce h-3.5" />
            <span className="w-1 bg-indigo-300 rounded-full animate-bounce [animation-delay:-0.25s] h-2" />
            <span className="w-1 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.10s] h-3.5" />
          </div>
        </div>
      )}
    </div>
  );
};

