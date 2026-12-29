import { Avatar } from '@base-ui/react/avatar';
import { useEffect, useState } from 'react';
import { VolumeControl } from '../../components/ui/volume-control';
import type { Channel, Participant } from '../../data/mockChannels';
import { formatDuration, getInitials } from '../../lib/format';
import { ChannelHeader } from './components/channel-header';
import { ParticipantsStrip } from './components/participants-strip';
import { PttButton } from './components/ptt-button';

interface OnChannelScreenProps {
  channel: Channel;
  displayName: string;
  wsConnected: boolean;
  participants: Participant[];
  isTalking: boolean;
  remoteSpeakerName: string | null;
  volume: number;
  muted: boolean;
  onStartTalking: () => void;
  onStopTalking: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onOpenDetails: () => void;
  onLeave: () => void;
}

export function OnChannelScreen({
  channel,
  displayName,
  wsConnected,
  participants,
  isTalking,
  remoteSpeakerName,
  volume,
  muted,
  onStartTalking,
  onStopTalking,
  onVolumeChange,
  onToggleMute,
  onOpenDetails,
  onLeave,
}: OnChannelScreenProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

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
        onStartTalking();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        onStopTalking();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onStartTalking, onStopTalking]);

  const statusText = isTalking
    ? 'You’re transmitting'
    : remoteSpeakerName
      ? `${remoteSpeakerName} is transmitting`
      : 'Channel is clear';

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-[var(--bg-canvas)]">
      <ChannelHeader
        channelName={channel.name}
        channelCode={channel.code}
        participantCount={participants.length}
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
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-semibold uppercase ${
            wsConnected ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-[var(--radius-full)] ${
              wsConnected ? 'bg-[var(--color-success)]' : 'bg-[var(--color-danger)]'
            }`}
            aria-hidden="true"
          />
          {wsConnected ? 'Connected' : 'Offline'}
        </span>
      </div>

      <div className="px-5 pt-6 pb-2 text-center space-y-5">
        <div>
          <span
            className={`brutal-badge inline-block px-3 py-1 font-semibold uppercase ${
              isTalking || remoteSpeakerName
                ? 'bg-[#0C0C0C] text-[var(--bg-brand)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
            role="status"
          >
            {statusText}
          </span>
        </div>

        <ParticipantsStrip participants={participants} />
      </div>

      <PttButton
        isTalking={isTalking}
        onStartTalking={onStartTalking}
        onStopTalking={onStopTalking}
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
