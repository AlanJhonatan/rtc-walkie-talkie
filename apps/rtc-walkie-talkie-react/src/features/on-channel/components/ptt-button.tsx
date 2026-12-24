import { Mic } from 'lucide-react';

interface PttButtonProps {
  isTalking: boolean;
  onStartTalking: () => void;
  onStopTalking: () => void;
}

export function PttButton({ isTalking, onStartTalking, onStopTalking }: PttButtonProps) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-6">
      <button
        type="button"
        onMouseDown={onStartTalking}
        onMouseUp={onStopTalking}
        onMouseLeave={onStopTalking}
        onTouchStart={(e) => {
          e.preventDefault();
          onStartTalking();
        }}
        onTouchEnd={onStopTalking}
        onTouchCancel={onStopTalking}
        aria-pressed={isTalking}
        className={`flex h-48 w-48 select-none flex-col items-center justify-center gap-2 rounded-[var(--radius-full)] border-2 border-[#0C0C0C] text-center transition-transform duration-75 cursor-pointer ${
          isTalking
            ? 'translate-x-[2px] translate-y-[2px] bg-[#0C0C0C] text-[var(--bg-brand)] shadow-none'
            : 'bg-[var(--bg-brand)] text-[var(--text-primary)]'
        }`}
        style={!isTalking ? { boxShadow: 'var(--shadow-brutal-md)' } : undefined}
      >
        <Mic className="h-9 w-9" aria-hidden="true" />
        <span className="font-display text-lg font-bold">
          {isTalking ? 'You’re live' : 'Hold to talk'}
        </span>
        <span className="font-mono-tabular text-xs uppercase tracking-wider opacity-80">
          Push to talk
        </span>
      </button>

      <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
        Tip: Hold the Space bar to talk
      </p>
    </main>
  );
}
