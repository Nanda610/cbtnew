import React, { useEffect, useRef } from 'react';
import { Clock, AlertCircle } from 'lucide-react';

interface CountdownTimerProps {
  remainingSeconds: number;
  onTick: (newSeconds: number) => void;
  onTimeUp: () => void;
  isRunning?: boolean;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  remainingSeconds,
  onTick,
  onTimeUp,
  isRunning = true,
}) => {
  const onTickRef = useRef(onTick);
  const onTimeUpRef = useRef(onTimeUp);
  const remainingSecondsRef = useRef(remainingSeconds);

  useEffect(() => {
    onTickRef.current = onTick;
    onTimeUpRef.current = onTimeUp;
  });

  useEffect(() => {
    remainingSecondsRef.current = remainingSeconds;
  }, [remainingSeconds]);

  useEffect(() => {
    if (!isRunning || remainingSecondsRef.current <= 0) return;

    const interval = setInterval(() => {
      const current = remainingSecondsRef.current;
      if (current <= 1) {
        clearInterval(interval);
        onTickRef.current(0);
        onTimeUpRef.current();
      } else {
        const next = current - 1;
        remainingSecondsRef.current = next;
        onTickRef.current(next);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  const isLowTime = remainingSeconds <= 300; // less than 5 minutes

  const formatDigits = (val: number) => String(val).padStart(2, '0');

  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border font-mono font-semibold transition-colors ${
        isLowTime
          ? 'bg-rose-950/80 border-rose-500 text-rose-300 animate-pulse'
          : 'bg-slate-900/90 border-slate-700 text-slate-200'
      }`}
      title="Sisa Waktu Ujian"
    >
      {isLowTime ? (
        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
      ) : (
        <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
      )}
      <div className="flex items-center text-sm md:text-base">
        {hours > 0 && <span>{formatDigits(hours)}:</span>}
        <span>{formatDigits(minutes)}</span>
        <span className="mx-0.5">:</span>
        <span>{formatDigits(seconds)}</span>
      </div>
      {isLowTime && (
        <span className="text-[10px] hidden sm:inline-block font-sans font-bold bg-rose-500/30 text-rose-300 px-1.5 py-0.5 rounded uppercase">
          &lt; 5 mnt
        </span>
      )}
    </div>
  );
};
