import { Avatar } from '@base-ui/react/avatar';
import { ArrowLeft, Info } from 'lucide-react';
import { getInitials } from '../../../lib/format';

interface ChannelHeaderProps {
  channelName: string;
  channelCode: string;
  participantCount: number;
  displayName: string;
  onLeave: () => void;
  onOpenDetails: () => void;
}

export function ChannelHeader({
  channelName,
  channelCode,
  participantCount,
  displayName,
  onLeave,
  onOpenDetails,
}: ChannelHeaderProps) {
  return (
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
              {channelName}
            </h1>
            <span className="brutal-badge bg-[var(--bg-surface)] px-1.5 py-0.5 font-semibold text-[var(--text-primary)]">
              {channelCode}
            </span>
          </div>
          <p className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
            {participantCount} participants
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
          <span
            className="h-2 w-2 rounded-[var(--radius-full)] bg-[var(--color-success)]"
            aria-hidden="true"
          />
          Connected
        </span>
      </div>
    </header>
  );
}
