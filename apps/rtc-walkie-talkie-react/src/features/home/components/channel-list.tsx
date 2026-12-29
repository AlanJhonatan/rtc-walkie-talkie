import { Lock, Plus, Radio, Users } from "lucide-react";
import type { Channel } from "../../../data/mockChannels";

interface ChannelListProps {
  channels: Channel[];
  totalOnline: number;
  onJoinClick: (channel: Channel) => void;
  onCreateChannel: () => void;
}

export function ChannelList({
  channels,
  totalOnline,
  onJoinClick,
  onCreateChannel,
}: ChannelListProps) {
  return (
    <section className="mt-9">
      <div className="mb-4 flex items-baseline justify-between">
        <h2
          className="font-display font-bold text-[var(--text-primary)]"
          style={{
            fontSize: "var(--text-heading)",
            lineHeight: "var(--leading-heading)",
            letterSpacing: "var(--tracking-heading)",
          }}
        >
          Nearby channels
        </h2>
        <span className="font-mono-tabular text-xs font-semibold uppercase text-[var(--text-secondary)]">
          {totalOnline} online
        </span>
      </div>

      <ul className="space-y-3">
        <li>
          <button
            type="button"
            onClick={onCreateChannel}
            className="brutal-btn brutal-btn-primary flex w-full items-center justify-center gap-2 px-4 text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Start a new channel
          </button>
        </li>
        {channels.map((channel) => (
          <li key={channel.id} className="brutal-card flex items-center justify-between gap-3 p-4">
            <div className="flex min-w-0 items-start gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border-2 border-[#0C0C0C] bg-[var(--bg-surface-tinted)]"
                aria-hidden="true"
              >
                <Radio className="h-4 w-4 text-[var(--text-primary)]" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display truncate text-base font-bold text-[var(--text-primary)]">
                    {channel.name}
                  </span>
                  {channel.locked && (
                    <span className="brutal-badge inline-flex items-center gap-1 bg-[var(--bg-surface-tinted)] px-1.5 py-0.5 font-semibold uppercase text-[var(--text-primary)]">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Locked
                    </span>
                  )}
                </div>
                <div className="font-mono-tabular flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {channel.locked ? 0 : totalOnline}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{channel.locked ? 'Locked' : totalOnline > 0 ? 'Active now' : 'Empty'}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onJoinClick(channel)}
              className="brutal-btn brutal-btn-brand shrink-0 px-4 text-sm"
            >
              Join
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
