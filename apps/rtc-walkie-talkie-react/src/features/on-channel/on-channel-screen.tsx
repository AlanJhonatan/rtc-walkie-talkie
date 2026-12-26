import { Avatar } from '@base-ui/react/avatar';
import { useEffect, useState } from 'react';
import { VolumeControl } from '../../components/ui/volume-control';
import type { Channel } from '../../data/mockChannels';
import { formatDuration, getInitials } from '../../lib/format';
import { ChannelHeader } from './components/channel-header';
import { ParticipantsStrip } from './components/participants-strip';
import { PttButton } from './components/ptt-button';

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

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-[var(--bg-canvas)]">
      <ChannelHeader
        channelName={channel.name}
        channelCode={channel.code}
        participantCount={allParticipants.length}
        onLeave={onLeave}
        onOpenDetails={onOpenDetails}
      />

      <div className="flex items-center justify-between border-b-2 border-[#0C0C0C] bg-[var(--bg-surface)] px-5 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <Avatar.Root className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-full)] border-2 border-[#0C0C0C] bg-[var(--bg-surface)] font-display text-xs font-bold text-[var(--text-primary)]">
            <Avatar.Fallback>{getInitials(displayName)}</Avatar.Fallback>
          </Avatar.Root>
          <span className="font-display text-sm font-bold text-[var(--text-primary)]">
            {displayName}
          </span>
        </div>
        <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
          {formatDuration(elapsedSeconds)}
        </span>
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 font-semibold uppercase text-[var(--color-success)]">
          <span
            className="h-2 w-2 rounded-[var(--radius-full)] bg-[var(--color-success)]"
            aria-hidden="true"
          />
          Connected
        </span>
      </div>

      <div className="px-5 pt-6 pb-2 text-center space-y-5">
        <div>
          <span
            className={`brutal-badge inline-block px-3 py-1 font-semibold uppercase ${
              isTalking
                ? 'bg-[#0C0C0C] text-[var(--bg-brand)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
            role="status"
          >
            {isTalking ? 'You’re transmitting' : 'Channel is clear'}
          </span>
        </div>

        <ParticipantsStrip participants={allParticipants} />
      </div>

      <PttButton
        isTalking={isTalking}
        onStartTalking={() => setIsTalking(true)}
        onStopTalking={() => setIsTalking(false)}
      />

      <section className="border-t-2 border-[#0C0C0C] bg-[var(--bg-surface)] px-5 pt-4 pb-3.5 space-y-4">
        <VolumeControl
          volume={volume}
          muted={muted}
          onVolumeChange={onVolumeChange}
          onToggleMute={onToggleMute}
          showPercentage
        />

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
