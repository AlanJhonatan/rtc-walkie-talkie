import { useEffect, useState } from 'react';
import { Avatar } from '@base-ui/react/avatar';
import { Slider } from '@base-ui/react/slider';
import { Tooltip } from '@base-ui/react/tooltip';
import { ArrowLeft, Info, Mic, Volume2, VolumeX } from 'lucide-react';
import type { Channel } from '../data/mockChannels';

interface OnChannelScreenProps {
  channel: Channel;
  displayName: string;
  volume: number;
  muted: boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onOpenDetails: () => void;
  onLeave: () => void;
}

function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';
}

export function OnChannelScreen({
  channel,
  displayName,
  volume,
  muted,
  onVolumeChange,
  onToggleMute,
  onOpenDetails,
  onLeave,
}: OnChannelScreenProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTalking, setIsTalking] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        setIsTalking(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsTalking(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const allParticipants = [
    ...channel.participants,
    { id: 'current-user', name: displayName, role: 'Listening' as const, online: true },
  ];

  const effectiveVolume = muted ? 0 : volume;

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-[var(--bg-canvas)]">
      {/* 1. Top bar (Brand Yellow) */}
      <header className="space-y-3 border-b-2 border-[#0C0C0C] bg-[var(--bg-brand)] px-5 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onLeave}
            aria-label="Leave channel"
            className="brutal-btn brutal-btn-secondary flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-full)]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display truncate text-lg font-bold text-[var(--text-primary)]">
                {channel.name}
              </h1>
              <span className="brutal-badge bg-[var(--bg-surface)] px-1.5 py-0.5 font-semibold text-[var(--text-primary)]">
                {channel.code}
              </span>
            </div>
            <p className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
              {allParticipants.length} participants
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenDetails}
            aria-label="Channel details"
            className="brutal-btn brutal-btn-secondary flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-full)]"
          >
            <Info className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Avatar.Root className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-full)] border-2 border-[#0C0C0C] bg-[var(--bg-surface)] font-display text-xs font-bold text-[var(--text-primary)]">
              <Avatar.Fallback>{getInitials(displayName)}</Avatar.Fallback>
            </Avatar.Root>
            <span className="font-display text-sm font-bold text-[var(--text-primary)]">
              {displayName}
            </span>
          </div>
          <span className="brutal-badge inline-flex items-center gap-1.5 bg-[var(--bg-surface)] px-2 py-0.5 font-semibold uppercase text-[var(--color-success)]">
            <span className="h-2 w-2 rounded-[var(--radius-full)] bg-[var(--color-success)]" aria-hidden="true" />
            Connected
          </span>
        </div>
      </header>

      {/* 2. Duration line */}
      <div className="flex items-center justify-between border-b-2 border-[#0C0C0C] bg-[var(--bg-surface)] px-5 py-2.5 text-xs">
        <span className="font-mono-tabular font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          On channel
        </span>
        <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
          {formatDuration(elapsedSeconds)}
        </span>
      </div>

      {/* 3. Current state & 4. Participants */}
      <div className="px-5 pt-6 pb-2 text-center space-y-5">
        <div>
          <span
            className={`brutal-badge inline-block px-3 py-1 font-semibold uppercase ${
              isTalking
                ? 'bg-[var(--action-primary-bg)] text-[var(--action-primary-fg)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
            role="status"
          >
            {isTalking ? 'You’re transmitting' : 'Channel is clear'}
          </span>
        </div>

        <div className="space-y-2">
          <Tooltip.Provider>
            <div className="flex items-center justify-center -space-x-2.5">
              {allParticipants.map((person) => (
                <Tooltip.Root key={person.id}>
                  <Tooltip.Trigger
                    render={
                      <button
                        type="button"
                        className="rounded-[var(--radius-full)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0C0C0C]"
                        aria-label={person.name}
                      />
                    }
                  >
                    <Avatar.Root
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-full)] border-2 border-[#0C0C0C] font-display text-xs font-bold ${
                        person.id === 'current-user'
                          ? 'bg-[var(--bg-brand)] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      }`}
                    >
                      <Avatar.Fallback>{getInitials(person.name)}</Avatar.Fallback>
                    </Avatar.Root>
                  </Tooltip.Trigger>
                  <Tooltip.Portal>
                    <Tooltip.Positioner sideOffset={8}>
                      <Tooltip.Popup
                        className="border-2 border-[#0C0C0C] bg-[var(--action-primary-bg)] px-2.5 py-1 font-mono-tabular text-xs font-semibold text-[var(--action-primary-fg)]"
                        style={{
                          borderRadius: 'var(--radius-sm)',
                          boxShadow: 'var(--shadow-brutal-sm)',
                        }}
                      >
                        {person.id === 'current-user' ? `${person.name} (You)` : person.name}
                      </Tooltip.Popup>
                    </Tooltip.Positioner>
                  </Tooltip.Portal>
                </Tooltip.Root>
              ))}
            </div>
          </Tooltip.Provider>
          <p className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
            {allParticipants.length} connected
          </p>
        </div>
      </div>

      {/* 5. Main Push to Talk area */}
      <main className="flex flex-1 flex-col items-center justify-center gap-4 px-5 py-6">
        <button
          type="button"
          onMouseDown={() => setIsTalking(true)}
          onMouseUp={() => setIsTalking(false)}
          onMouseLeave={() => setIsTalking(false)}
          onTouchStart={(e) => {
            e.preventDefault();
            setIsTalking(true);
          }}
          onTouchEnd={() => setIsTalking(false)}
          onTouchCancel={() => setIsTalking(false)}
          aria-pressed={isTalking}
          className={`flex h-48 w-48 select-none flex-col items-center justify-center gap-2 rounded-[var(--radius-full)] border-2 border-[#0C0C0C] text-center transition-transform duration-75 cursor-pointer ${
            isTalking
              ? 'translate-x-[2px] translate-y-[2px] bg-[var(--action-primary-bg)] text-[var(--action-primary-fg)] shadow-none'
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

      {/* 6. Bottom audio control & 7. Footer */}
      <section className="border-t-2 border-[#0C0C0C] bg-[var(--bg-surface)] px-5 pt-4 pb-3.5 space-y-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute speaker' : 'Mute speaker'}
            className="brutal-btn brutal-btn-secondary flex h-11 w-11 shrink-0 items-center justify-center"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>

          <Slider.Root
            value={effectiveVolume}
            onValueChange={(val) => onVolumeChange(Array.isArray(val) ? val[0] : val)}
            min={0}
            max={100}
            aria-label="Speaker volume"
            className="flex-1 py-2"
          >
            <Slider.Control className="flex w-full cursor-pointer items-center">
              <Slider.Track className="relative h-2.5 w-full rounded-[var(--radius-full)] border-2 border-[#0C0C0C] bg-[var(--bg-canvas)]">
                <Slider.Indicator className="h-full rounded-[var(--radius-full)] bg-[var(--bg-brand)]" />
                <Slider.Thumb className="block h-5 w-5 rounded-[var(--radius-full)] border-2 border-[#0C0C0C] bg-[var(--bg-surface)] shadow-[2px_2px_0px_#0C0C0C]" />
              </Slider.Track>
            </Slider.Control>
          </Slider.Root>

          <span className="font-mono-tabular w-11 text-right text-sm font-semibold text-[var(--text-primary)]">
            {effectiveVolume}%
          </span>
        </div>

        {/* 7. Footer */}
        <footer className="flex items-center justify-between border-t-2 border-[#0C0C0C] pt-3 font-mono-tabular text-xs">
          <span className="text-[var(--text-secondary)]">{channel.code}</span>
          <button
            type="button"
            onClick={onOpenDetails}
            className="font-display text-sm font-bold text-[var(--text-primary)] underline underline-offset-4 cursor-pointer"
          >
            Channel details
          </button>
        </footer>
      </section>
    </div>
  );
}
