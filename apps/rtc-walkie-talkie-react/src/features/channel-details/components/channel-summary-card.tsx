import { Lock, Radio, Unlock } from 'lucide-react';
import type { Channel } from '../../../data/mockChannels';

interface ChannelSummaryCardProps {
  channel: Channel;
}

export function ChannelSummaryCard({ channel }: ChannelSummaryCardProps) {
  return (
    <section className="brutal-card p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-[var(--text-primary)]" aria-hidden="true" />
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-secondary)]">
            {channel.code}
          </span>
        </div>
        <span className="brutal-badge inline-flex items-center gap-1.5 bg-[var(--bg-surface-tinted)] px-2 py-0.5 font-semibold uppercase text-[var(--text-primary)]">
          {channel.locked ? (
            <>
              <Lock className="h-3 w-3" aria-hidden="true" />
              Password locked
            </>
          ) : (
            <>
              <Unlock className="h-3 w-3" aria-hidden="true" />
              Open channel
            </>
          )}
        </span>
      </div>
      <h2
        className="font-display font-bold text-[var(--text-primary)]"
        style={{
          fontSize: 'var(--text-title)',
          lineHeight: 'var(--leading-title)',
          letterSpacing: 'var(--tracking-title)',
        }}
      >
        {channel.name}
      </h2>
      <p className="text-base text-[var(--text-secondary)]">{channel.description}</p>
    </section>
  );
}
