import { ArrowLeft } from 'lucide-react';
import type { Channel } from '../../data/mockChannels';
import { ChannelCodeCard } from './components/channel-code-card';
import { ChannelSummaryCard } from './components/channel-summary-card';
import { ParticipantsList } from './components/participants-list';
import { RadioPreferencesCard } from './components/radio-preferences-card';

interface ChannelDetailsScreenProps {
  channel: Channel;
  displayName: string;
  volume: number;
  muted: boolean;
  notificationsEnabled: boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onToggleNotifications: (enabled: boolean) => void;
  onBackToChannel: () => void;
  onLeaveChannel: () => void;
}

export function ChannelDetailsScreen({
  channel,
  displayName,
  volume,
  muted,
  notificationsEnabled,
  onVolumeChange,
  onToggleMute,
  onToggleNotifications,
  onBackToChannel,
  onLeaveChannel,
}: ChannelDetailsScreenProps) {
  const allParticipants = [
    ...channel.participants,
    { id: 'current-user', name: displayName, role: 'Listening' as const, online: true },
  ];

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-[var(--bg-canvas)]">
      <div>
        <header className="flex items-center justify-between border-b-2 border-[#0C0C0C] bg-[var(--bg-brand)] px-5 py-3.5">
          <button
            type="button"
            onClick={onBackToChannel}
            aria-label="Back to channel"
            className="brutal-btn brutal-btn-secondary flex h-11 w-11 items-center justify-center rounded-[var(--radius-full)]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Channel info
          </h1>
          <span className="font-display text-sm font-bold text-[var(--text-primary)]">
            Raddim
          </span>
        </header>

        <div className="px-5 pt-6 pb-8 space-y-9">
          <ChannelSummaryCard channel={channel} />
          <ParticipantsList participants={allParticipants} />
          <RadioPreferencesCard
            volume={volume}
            muted={muted}
            notificationsEnabled={notificationsEnabled}
            onVolumeChange={onVolumeChange}
            onToggleMute={onToggleMute}
            onToggleNotifications={onToggleNotifications}
          />
          <ChannelCodeCard code={channel.code} />
        </div>
      </div>

      <div className="border-t-2 border-[#0C0C0C] bg-[var(--bg-surface)] p-5">
        <button
          type="button"
          onClick={onLeaveChannel}
          className="brutal-btn brutal-btn-primary w-full px-4 text-base"
        >
          Leave channel
        </button>
      </div>
    </div>
  );
}
