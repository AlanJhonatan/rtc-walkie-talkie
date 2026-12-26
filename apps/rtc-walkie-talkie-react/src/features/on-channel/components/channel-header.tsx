import { ArrowLeft, Info } from "lucide-react";

interface ChannelHeaderProps {
  channelName: string;
  channelCode: string;
  participantCount: number;
  onLeave: () => void;
  onOpenDetails: () => void;
}

export function ChannelHeader({
  channelName,
  channelCode,
  participantCount,
  onLeave,
  onOpenDetails,
}: ChannelHeaderProps) {
  return (
    <header className="space-y-3 border-t-2 border-b-2 border-[#0C0C0C] bg-[var(--bg-brand)] px-5 py-3.5">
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
              {channelName} | {channelCode}
            </h1>
          </div>
          <p className="font-mono-tabular text-xs font-medium text-[var(--text-secondary)]">
            {participantCount} participants
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenDetails}
          aria-label="Channel details"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-full)]"
        >
          <Info className="h-7 w-7" />
        </button>
      </div>
    </header>
  );
}
