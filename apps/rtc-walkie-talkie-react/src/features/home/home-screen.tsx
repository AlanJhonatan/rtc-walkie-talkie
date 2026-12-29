import { useState } from "react";
import type { Channel } from "../../data/mockChannels";
import { ChannelList } from "./components/channel-list";
import { DisplayNameCard } from "./components/display-name-card";
import { PasswordDrawer } from "./components/password-drawer";

interface HomeScreenProps {
  displayName: string;
  wsConnected: boolean;
  onlineCount: number;
  onSaveDisplayName: (name: string) => void;
  channels: Channel[];
  onJoinChannel: (channel: Channel, password?: string) => void;
}

export function HomeScreen({
  displayName,
  wsConnected,
  onlineCount,
  onSaveDisplayName,
  channels,
  onJoinChannel,
}: HomeScreenProps) {
  const [lockedChannel, setLockedChannel] = useState<Channel | null>(null);

  const handleJoinClick = (channel: Channel) => {
    if (channel.locked) {
      setLockedChannel(channel);
    } else {
      onJoinChannel(channel);
    }
  };

  const handleCreateChannel = () => {
    const codeNum = Math.floor(100 + Math.random() * 900);
    const id = `ch-${codeNum}`;
    onJoinChannel({
      id,
      code: `CH-${codeNum}`,
      name: `Channel ${codeNum}`,
      description: 'Open radio channel.',
      activity: 'Active now',
      locked: false,
      participants: [],
    });
  };

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-[var(--bg-canvas)]">
      <div>
        <header className="flex items-center justify-between border-b-2 border-[#0C0C0C] bg-[var(--bg-brand)] px-5 py-3.5">
          <span className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Raddim
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 font-semibold uppercase text-[var(--color-success)]">
            <span
              className="h-2 w-2 rounded-[var(--radius-full)] bg-[var(--color-success)]"
              aria-hidden="true"
            />
            Online
          </span>
        </header>

        <div className="px-5 pt-6 pb-8">
          <section className="space-y-2">
            <span className="font-mono-tabular text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Your radio
            </span>
            <h1
              className="font-display font-bold text-[var(--text-primary)]"
              style={{
                fontSize: "var(--text-hero)",
                lineHeight: "var(--leading-hero)",
                letterSpacing: "var(--tracking-hero)",
              }}
            >
              Pick a channel
            </h1>
            <p className="text-base text-[var(--text-secondary)]">
              Set your callsign and tune in to a nearby frequency.
            </p>
          </section>

          <DisplayNameCard displayName={displayName} onSaveDisplayName={onSaveDisplayName} />

          <ChannelList
            channels={channels}
            totalOnline={onlineCount}
            onJoinClick={handleJoinClick}
            onCreateChannel={handleCreateChannel}
          />
        </div>
      </div>

      <footer className="flex items-center justify-between border-t-2 border-[#0C0C0C] bg-[var(--bg-surface)] px-5 py-3.5 font-mono-tabular text-xs text-[var(--text-secondary)]">
        <span>Audio interface demo</span>
        <span>{channels.length} channels</span>
      </footer>

      <PasswordDrawer
        channel={lockedChannel}
        onClose={() => setLockedChannel(null)}
        onUnlock={(ch, password) => {
          setLockedChannel(null);
          onJoinChannel(ch, password);
        }}
      />
    </div>
  );
}
